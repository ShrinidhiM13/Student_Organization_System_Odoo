import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { sendEmail } from '../../config/mailer';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../../shared/errors/AppError';
import { Role, UserStatus, OtpType, ApplicationStatus } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { otpService } from '../../shared/services/otp.service';

function generateSixDigitOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

export function formatAuthUserResponse(user: any) {
  const roles = Array.from(
    new Set([user.primaryRole, ...((user.roleAssignments || []).map((r: any) => r.role))])
  );

  let membershipStatus: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE' = 'NONE';
  if (user.subscriptions && user.subscriptions.length > 0) {
    membershipStatus = 'ACTIVE';
  } else if (user.studentApplication) {
    membershipStatus = user.studentApplication.status as 'PENDING' | 'APPROVED' | 'REJECTED';
  } else if (user.primaryRole === Role.MEMBER) {
    membershipStatus = 'PENDING';
  }

  let volunteerStatus: 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE' = 'NONE';
  if (user.volunteerApplication) {
    volunteerStatus = user.volunteerApplication.status as 'PENDING' | 'APPROVED' | 'REJECTED';
  } else if (roles.includes(Role.VOLUNTEER)) {
    volunteerStatus = 'APPROVED';
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.primaryRole,
    primaryRole: user.primaryRole,
    roles,
    avatarUrl: user.avatarUrl || null,
    phone: user.phone || null,
    isEmailVerified: user.isEmailVerified,
    status: user.status,
    hasActiveMembership: user.subscriptions ? user.subscriptions.length > 0 : false,
    activeSubscription: (user.subscriptions && user.subscriptions[0]) || null,
    membershipStatus,
    volunteerStatus,
    studentApplication: user.studentApplication || null,
    volunteerApplication: user.volunteerApplication || null,
    isStudentVerified:
      user.studentApplication?.status === 'APPROVED' ||
      (user.subscriptions && user.subscriptions.length > 0),
    studentIdNumber: user.studentApplication?.studentIdNumber || null,
    collegeName: user.studentApplication?.institution || null,
    department: user.studentApplication?.academicProgram || null,
    graduationYear: user.studentApplication?.graduationYear || null,
  };
}

export class AuthService {
  async signup(data: {
    name: string;
    email: string;
    password: string;
    confirmPassword?: string;
    userType?: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER' | 'VISITOR';
    role?: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER' | 'VISITOR';
    avatarUrl?: string;
    phone?: string;
    studentIdNumber?: string;
    institution?: string;
    academicProgram?: string;
    graduationYear?: number | string;
    idDocumentUrl?: string;
    skills?: string;
    interests?: string;
    availability?: string;
    supportingDocUrl?: string;
  }) {
    let effectiveRole: Role = Role.MEMBER;
    const rawRole = data.userType || data.role;
    if (rawRole === 'VISITOR' || rawRole === 'BUYER_VISITOR') {
      effectiveRole = Role.BUYER_VISITOR;
    } else if (rawRole === 'VOLUNTEER') {
      effectiveRole = Role.VOLUNTEER;
    } else {
      effectiveRole = Role.MEMBER;
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    let user: any;
    if (existingUser) {
      if (existingUser.isEmailVerified) {
        throw new ConflictError('An account with this email already exists.');
      }
      // If user exists but not verified, update password and resend OTP
      const passwordHash = await bcrypt.hash(data.password, 10);
      user = await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: data.name,
          passwordHash,
          primaryRole: effectiveRole,
          avatarUrl: data.avatarUrl || existingUser.avatarUrl,
          phone: data.phone || existingUser.phone,
        },
      });
    } else {
      const passwordHash = await bcrypt.hash(data.password, 10);
      user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash,
          avatarUrl: data.avatarUrl || null,
          phone: data.phone || null,
          primaryRole: effectiveRole,
          status: UserStatus.PENDING_VERIFICATION,
          isEmailVerified: false,
          roleAssignments: {
            create: {
              role: effectiveRole,
              scope: 'GLOBAL',
              reason: 'Initial registration choice',
            },
          },
        },
      });
    }

    // Persist Student Verification Application if Member (Membership stays PENDING until approved)
    if (effectiveRole === Role.MEMBER) {
      await prisma.studentVerificationApplication.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          studentIdNumber: data.studentIdNumber || `SRN-${Date.now().toString().slice(-6)}`,
          institution: data.institution || 'Skyline Collegiate Campus',
          academicProgram: data.academicProgram || 'General Degree Program',
          graduationYear: data.graduationYear ? Number(data.graduationYear) : new Date().getFullYear() + 2,
          idDocumentUrl:
            data.idDocumentUrl ||
            data.avatarUrl ||
            'https://images.unsplash.com/photo-1544717305-2782549b5136',
          status: ApplicationStatus.PENDING,
        },
        update: {
          studentIdNumber: data.studentIdNumber || undefined,
          institution: data.institution || undefined,
          academicProgram: data.academicProgram || undefined,
          graduationYear: data.graduationYear ? Number(data.graduationYear) : undefined,
          idDocumentUrl: data.idDocumentUrl || undefined,
          status: ApplicationStatus.PENDING,
        },
      });
    } else if (effectiveRole === Role.VOLUNTEER) {
      await prisma.volunteerApplication.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          studentIdNumber: data.studentIdNumber || null,
          institution: data.institution || null,
          skills: data.skills || 'Event logistics, operational assistance',
          interests: data.interests || 'Events and student coordination',
          availability: data.availability || 'Weekends & campus event days',
          supportingDocUrl: data.supportingDocUrl || data.idDocumentUrl || null,
          status: ApplicationStatus.PENDING,
        },
        update: {
          skills: data.skills || undefined,
          interests: data.interests || undefined,
          availability: data.availability || undefined,
          status: ApplicationStatus.PENDING,
        },
      });
    }

    // Generate & Store Encrypted OTP in Redis (5-minute TTL, 3 attempts max)
    const { otp, sessionId } = await otpService.createOtpSession(data.email, 'SIGNUP');

    console.log(`\n======================================================`);
    console.log(`🔑 [SKYLINE SIGNUP OTP CODE]: ${otp} for ${data.email} (Session: ${sessionId.slice(0, 8)}...)`);
    console.log(`======================================================\n`);

    // Send OTP via SMTP
    await sendEmail({
      to: data.email.toLowerCase(),
      subject: 'Your Skyline Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a; margin-top: 0;">Skyline Student Organization</h2>
          <p style="color: #475569; font-size: 15px;">Welcome to Skyline. Please use the verification code below to verify your account:</p>
          <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1e40af; border-radius: 6px; margin: 24px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 13px;">This code will expire in 5 minutes (maximum 3 attempts). If you did not register for Skyline, please ignore this email.</p>
        </div>
      `,
    });

    return {
      email: data.email.toLowerCase(),
      userType: effectiveRole,
      otp,
      sessionId,
      message: 'Verification code sent to registered email address (valid for 5 minutes).',
    };
  }

  async verifyOtp(data: { email: string; code: string; type?: OtpType; sessionId?: string }) {
    const email = data.email.toLowerCase().trim();
    const sessionType = data.type === OtpType.PASSWORD_RESET ? 'PASSWORD_RESET' : 'SIGNUP';

    // Verify encrypted OTP and session in Redis (5-minute TTL, 3 attempts limit)
    await otpService.verifyOtpSession({
      sessionId: data.sessionId,
      email,
      code: data.code,
      type: sessionType,
    });

    // Update user
    const user = await prisma.user.update({
      where: { email },
      data: {
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
      },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
        },
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    await logAudit({
      actorId: user.id,
      action: 'EMAIL_VERIFIED',
      entityType: 'USER',
      entityId: user.id,
      newState: { isEmailVerified: true },
    });

    const token = generateToken(user.id);

    return {
      token,
      user: formatAuthUserResponse(user),
    };
  }

  async resendOtp(email: string, type: OtpType = OtpType.SIGNUP) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundError('No user account registered with this email.');
    }

    const sessionType = type === OtpType.PASSWORD_RESET ? 'PASSWORD_RESET' : 'SIGNUP';
    const { otp, sessionId } = await otpService.createOtpSession(email, sessionType);

    console.log(`\n======================================================`);
    console.log(`🔑 [SKYLINE RESENT OTP CODE]: ${otp} for ${email} (Session: ${sessionId.slice(0, 8)}...)`);
    console.log(`======================================================\n`);

    await sendEmail({
      to: email.toLowerCase(),
      subject: 'Your New Skyline Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a; margin-top: 0;">Skyline Student Organization</h2>
          <p style="color: #475569;">Here is your requested verification code:</p>
          <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1e40af; border-radius: 6px; margin: 24px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 13px;">This code will expire in 5 minutes (maximum 3 attempts).</p>
        </div>
      `,
    });

    return { otp, sessionId, message: 'A new verification code has been sent to your email (valid for 5 minutes).' };
  }

  async login(data: { email: string; password: string }) {
    const email = data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
        },
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedError('Please verify your email address with the OTP before logging in.');
    }

    const token = generateToken(user.id);

    return {
      token,
      user: formatAuthUserResponse(user),
    };
  }

  getGoogleAuthUrl(options: { userType?: string; redirectUri?: string; frontendOrigin?: string }) {
    const clientId = env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new BadRequestError('GOOGLE_CLIENT_ID is not configured in backend environment.');
    }
    const redirectUri = options.redirectUri || env.GOOGLE_CALLBACK_URL || `${env.APP_URL}/api/auth/google/callback`;
    const state = Buffer.from(
      JSON.stringify({
        userType: options.userType || 'BUYER_VISITOR',
        redirectUri,
        frontendOrigin: options.frontendOrigin,
        timestamp: Date.now(),
      })
    ).toString('base64url');

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
      state,
    });

    return `${env.GOOGLE_AUTH_URI}?${params.toString()}`;
  }

  async verifyGoogleIdToken(idToken: string) {
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    const payload = (await verifyRes.json()) as any;
    if (!verifyRes.ok || !payload.email) {
      throw new UnauthorizedError(payload.error_description || 'Invalid Google authentication token');
    }
    if (env.GOOGLE_CLIENT_ID && payload.aud !== env.GOOGLE_CLIENT_ID) {
      throw new UnauthorizedError('Google authentication token audience mismatch');
    }
    if (payload.email_verified !== 'true' && payload.email_verified !== true) {
      throw new UnauthorizedError('Google email address is not verified. Account linking requires a verified email.');
    }
    return {
      googleId: payload.sub as string,
      email: payload.email as string,
      name: (payload.name as string) || (payload.email as string).split('@')[0],
      avatarUrl: payload.picture as string | undefined,
    };
  }

  async handleGoogleCallback(code: string, state?: string): Promise<any> {
    const clientId = env.GOOGLE_CLIENT_ID;
    const clientSecret = env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new BadRequestError('Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) missing.');
    }

    let userType: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER' = 'BUYER_VISITOR';
    let redirectUri = env.GOOGLE_CALLBACK_URL || `${env.APP_URL}/api/auth/google/callback`;

    if (state) {
      try {
        const decoded = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
        if (decoded.userType) userType = decoded.userType;
        if (decoded.redirectUri) redirectUri = decoded.redirectUri;
      } catch (err) {
        // proceed with defaults
      }
    }

    const tokenResponse = await fetch(env.GOOGLE_TOKEN_URI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = (await tokenResponse.json()) as any;
    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new BadRequestError(tokenData.error_description || 'Failed to exchange authorization code with Google');
    }

    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = (await userInfoResponse.json()) as any;
    if (!userInfoResponse.ok || !profile.email) {
      throw new BadRequestError('Failed to retrieve user profile from Google');
    }

    if (profile.email_verified !== true && profile.email_verified !== 'true') {
      throw new UnauthorizedError('Google profile email is not verified. Account linking requires a verified email.');
    }

    return this.googleAuth({
      googleId: profile.sub,
      email: profile.email,
      name: profile.name || profile.email.split('@')[0],
      avatarUrl: profile.picture,
      userType,
    });
  }

  async googleAuth(data: {
    googleId?: string;
    idToken?: string;
    credential?: string;
    code?: string;
    email?: string;
    name?: string;
    avatarUrl?: string;
    phone?: string;
    userType?: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER';
    redirectUri?: string;
    studentIdNumber?: string;
    institution?: string;
    academicProgram?: string;
    graduationYear?: number | string;
    idDocumentUrl?: string;
    skills?: string;
    interests?: string;
    availability?: string;
    supportingDocUrl?: string;
  }): Promise<any> {
    let resolvedGoogleId = data.googleId;
    let resolvedEmail = data.email;
    let resolvedName = data.name;
    let resolvedAvatar = data.avatarUrl;

    // Real Token verification if token passed
    const tokenToVerify = data.idToken || data.credential;
    if (tokenToVerify) {
      const verified = await this.verifyGoogleIdToken(tokenToVerify);
      resolvedGoogleId = verified.googleId;
      resolvedEmail = verified.email;
      resolvedName = resolvedName || verified.name;
      resolvedAvatar = resolvedAvatar || verified.avatarUrl;
    } else if (data.code) {
      return this.handleGoogleCallback(data.code, undefined);
    }

    if (!resolvedGoogleId || !resolvedEmail) {
      throw new BadRequestError('Real Google OAuth authentication token (idToken/credential) or authorization code is required.');
    }

    const email = resolvedEmail.toLowerCase();
    const finalName = resolvedName || email.split('@')[0];
    const userByEmail = await prisma.user.findUnique({
      where: { email },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
        },
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    const userByGoogleId = await prisma.user.findUnique({
      where: { googleId: resolvedGoogleId },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
        },
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    if (userByEmail && userByGoogleId && userByEmail.id !== userByGoogleId.id) {
      throw new ConflictError(
        'This Google identity is already associated with another account profile.'
      );
    }

    let user = userByEmail || userByGoogleId;

    const defaultRole = (data.userType as Role) || Role.BUYER_VISITOR;

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: finalName,
          email,
          googleId: resolvedGoogleId,
          avatarUrl: resolvedAvatar || data.avatarUrl || null,
          phone: data.phone || null,
          primaryRole: defaultRole,
          status: UserStatus.ACTIVE,
          isEmailVerified: true, // Google accounts do not require email OTP
          roleAssignments: {
            create: {
              role: defaultRole,
              scope: 'GLOBAL',
              reason: 'Google OAuth registration',
            },
          },
        },
        include: {
          roleAssignments: { where: { isActive: true } },
          subscriptions: true,
          studentApplication: true,
          volunteerApplication: true,
        },
      });

      // For new Member registrations via Google OAuth: create pending student verification application
      if (defaultRole === Role.MEMBER) {
        const studentApp = await prisma.studentVerificationApplication.create({
          data: {
            userId: user.id,
            studentIdNumber: data.studentIdNumber || `SRN-${Date.now().toString().slice(-6)}`,
            institution: data.institution || 'Skyline Collegiate Campus',
            academicProgram: data.academicProgram || 'General Degree Program',
            graduationYear: data.graduationYear ? Number(data.graduationYear) : new Date().getFullYear() + 2,
            idDocumentUrl:
              data.idDocumentUrl ||
              resolvedAvatar ||
              'https://images.unsplash.com/photo-1544717305-2782549b5136',
            status: ApplicationStatus.PENDING,
          },
        });
        (user as any).studentApplication = studentApp;
      } else if (defaultRole === Role.VOLUNTEER) {
        const volApp = await prisma.volunteerApplication.create({
          data: {
            userId: user.id,
            skills: data.skills || 'Event logistics, operational assistance',
            interests: data.interests || 'Events and student coordination',
            availability: data.availability || 'Weekends & campus event days',
            supportingDocUrl: data.supportingDocUrl || data.idDocumentUrl || null,
            status: ApplicationStatus.PENDING,
          },
        });
        (user as any).volunteerApplication = volApp;
      }

      await logAudit({
        actorId: user.id,
        action: 'GOOGLE_SIGNUP',
        entityType: 'USER',
        entityId: user.id,
      });
    } else {
      // Existing account matched by email or googleId!
      // Enforce: Never replace identity if already linked to a different googleId
      if (user.googleId && user.googleId !== resolvedGoogleId) {
        throw new ConflictError(
          'This account is already linked to a different Google account identity. Please sign in with your primary email and password.'
        );
      }

      // If user exists by email but googleId was not linked yet:
      // Link Google identity safely to existing account without replacing credentials or roles
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: resolvedGoogleId,
            avatarUrl: user.avatarUrl || resolvedAvatar,
            isEmailVerified: true,
          },
          include: {
            roleAssignments: { where: { isActive: true } },
            subscriptions: {
              where: { status: 'ACTIVE', endDate: { gte: new Date() } },
            },
            studentApplication: true,
            volunteerApplication: true,
          },
        });

        await logAudit({
          actorId: user.id,
          action: 'GOOGLE_ACCOUNT_LINKED',
          entityType: 'USER',
          entityId: user.id,
          newState: { googleId: resolvedGoogleId, isEmailVerified: true },
        });
      }
    }

    const token = generateToken(user.id);

    return {
      token,
      user: formatAuthUserResponse(user),
    };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          include: { plan: true },
        },
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return formatAuthUserResponse(user);
  }

  async forgotPassword(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new NotFoundError('No user account registered with this email address.');
    }

    // Generate & Store Encrypted OTP in Redis (5-minute TTL, 3 attempts max)
    const { otp, sessionId } = await otpService.createOtpSession(normalizedEmail, 'PASSWORD_RESET');

    console.log(`\n======================================================`);
    console.log(`🔑 [SKYLINE PASSWORD RESET OTP CODE]: ${otp} for ${normalizedEmail} (Session: ${sessionId.slice(0, 8)}...)`);
    console.log(`======================================================\n`);

    // Send email with OTP
    await sendEmail({
      to: normalizedEmail,
      subject: 'Skyline - Password Reset Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a; margin-top: 0;">Skyline Student Organization</h2>
          <p style="color: #475569; font-size: 15px;">You requested a password reset for your Skyline account. Use the verification code below:</p>
          <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1e40af; border-radius: 6px; margin: 24px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 13px;">This code will expire in 5 minutes (maximum 3 attempts). If you did not request this reset, your account is secure and you can ignore this email.</p>
        </div>
      `,
    });

    return {
      email: normalizedEmail,
      sessionId,
      message: 'Password reset code has been sent to your email (valid for 5 minutes).',
    };
  }

  async resetPassword(data: { email: string; code: string; password: string; sessionId?: string }) {
    const normalizedEmail = data.email.toLowerCase().trim();

    // Verify encrypted OTP and session in Redis (5-minute TTL, 3 attempts limit)
    await otpService.verifyOtpSession({
      sessionId: data.sessionId,
      email: normalizedEmail,
      code: data.code,
      type: 'PASSWORD_RESET',
    });

    // Update password
    const passwordHash = await bcrypt.hash(data.password, 10);
    const updatedUser = await prisma.user.update({
      where: { email: normalizedEmail },
      data: { passwordHash },
    });

    await logAudit({
      actorId: updatedUser.id,
      action: 'PASSWORD_RESET',
      entityType: 'USER',
      entityId: updatedUser.id,
      newState: { passwordResetAt: new Date().toISOString() },
    });

    return {
      message: 'Password has been reset successfully. You can now sign in with your new password.',
    };
  }
}
