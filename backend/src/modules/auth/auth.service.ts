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
import { Role, UserStatus, OtpType } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';

function generateSixDigitOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

export class AuthService {
  async signup(data: {
    name: string;
    email: string;
    password: string;
    userType: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER';
  }) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existingUser) {
      if (existingUser.isEmailVerified) {
        throw new ConflictError('An account with this email already exists.');
      }
      // If user exists but not verified, update password and resend OTP
      const passwordHash = await bcrypt.hash(data.password, 10);
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: data.name,
          passwordHash,
          primaryRole: data.userType as Role,
        },
      });
    } else {
      const passwordHash = await bcrypt.hash(data.password, 10);
      await prisma.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash,
          primaryRole: data.userType as Role,
          status: UserStatus.PENDING_VERIFICATION,
          isEmailVerified: false,
          roleAssignments: {
            create: {
              role: data.userType as Role,
              scope: 'GLOBAL',
              reason: 'Initial registration choice',
            },
          },
        },
      });
    }

    // Generate & Save OTP
    const otp = generateSixDigitOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate old OTPs
    await prisma.otpCode.updateMany({
      where: { email: data.email.toLowerCase(), consumed: false },
      data: { consumed: true },
    });

    await prisma.otpCode.create({
      data: {
        email: data.email.toLowerCase(),
        code: otp,
        type: OtpType.SIGNUP,
        expiresAt,
      },
    });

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
          <p style="color: #64748b; font-size: 13px;">This code will expire in 10 minutes. If you did not register for Skyline, please ignore this email.</p>
        </div>
      `,
    });

    return {
      email: data.email.toLowerCase(),
      userType: data.userType,
      message: 'Verification code sent to registered email address.',
    };
  }

  async verifyOtp(data: { email: string; code: string; type: OtpType }) {
    const email = data.email.toLowerCase();
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        email,
        type: data.type,
        consumed: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      throw new BadRequestError('No active verification code found for this email.');
    }

    if (otpRecord.expiresAt < new Date()) {
      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { consumed: true },
      });
      throw new BadRequestError('Verification code has expired. Please request a new one.');
    }

    if (otpRecord.attempts >= 3) {
      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { consumed: true },
      });
      throw new BadRequestError('Maximum verification attempts exceeded. Please request a new code.');
    }

    if (otpRecord.code !== data.code) {
      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestError(`Invalid verification code. ${2 - otpRecord.attempts} attempts remaining.`);
    }

    // Mark consumed
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { consumed: true },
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
    const roles = Array.from(new Set([user.primaryRole, ...user.roleAssignments.map((r) => r.role)]));

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.primaryRole,
        primaryRole: user.primaryRole,
        roles,
        isEmailVerified: user.isEmailVerified,
        status: user.status,
        hasActiveMembership: user.subscriptions.length > 0,
      },
    };
  }

  async resendOtp(email: string, type: OtpType = OtpType.SIGNUP) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundError('No user account registered with this email.');
    }

    const otp = generateSixDigitOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpCode.updateMany({
      where: { email: email.toLowerCase(), consumed: false },
      data: { consumed: true },
    });

    await prisma.otpCode.create({
      data: {
        email: email.toLowerCase(),
        code: otp,
        type,
        expiresAt,
      },
    });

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
          <p style="color: #64748b; font-size: 13px;">This code will expire in 10 minutes.</p>
        </div>
      `,
    });

    return { message: 'A new verification code has been sent to your email.' };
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
    const roles = Array.from(new Set([user.primaryRole, ...user.roleAssignments.map((r) => r.role)]));

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.primaryRole,
        primaryRole: user.primaryRole,
        roles,
        isEmailVerified: user.isEmailVerified,
        status: user.status,
        hasActiveMembership: user.subscriptions.length > 0,
      },
    };
  }

  async googleAuth(data: {
    googleId: string;
    email: string;
    name: string;
    avatarUrl?: string;
    userType?: 'MEMBER' | 'BUYER_VISITOR' | 'VOLUNTEER';
  }) {
    const email = data.email.toLowerCase();
    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: data.googleId }, { email }] },
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
        },
      },
    });

    const defaultRole = (data.userType as Role) || Role.BUYER_VISITOR;

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: data.name,
          email,
          googleId: data.googleId,
          avatarUrl: data.avatarUrl,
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
        },
      });

      await logAudit({
        actorId: user.id,
        action: 'GOOGLE_SIGNUP',
        entityType: 'USER',
        entityId: user.id,
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: data.googleId,
          avatarUrl: user.avatarUrl || data.avatarUrl,
          isEmailVerified: true,
        },
        include: {
          roleAssignments: { where: { isActive: true } },
          subscriptions: {
            where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          },
        },
      });
    }

    const token = generateToken(user.id);
    const roles = Array.from(new Set([user.primaryRole, ...user.roleAssignments.map((r) => r.role)]));

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.primaryRole,
        primaryRole: user.primaryRole,
        roles,
        avatarUrl: user.avatarUrl,
        isEmailVerified: user.isEmailVerified,
        status: user.status,
        hasActiveMembership: user.subscriptions.length > 0,
      },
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

    const roles = Array.from(new Set([user.primaryRole, ...user.roleAssignments.map((r) => r.role)]));

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.primaryRole,
      primaryRole: user.primaryRole,
      roles,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      isEmailVerified: user.isEmailVerified,
      status: user.status,
      hasActiveMembership: user.subscriptions.length > 0,
      activeSubscription: user.subscriptions[0] || null,
      studentApplication: user.studentApplication || null,
      volunteerApplication: user.volunteerApplication || null,
      createdAt: user.createdAt,
    };
  }
}
