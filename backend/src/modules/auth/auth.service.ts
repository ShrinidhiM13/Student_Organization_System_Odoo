import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { authRepository, AuthRepository } from "./auth.repository";
import { toSafeUser } from "./auth.mapper";
import { AuthConstants } from "./auth.constants";
import { AuthResult, AuthTokens, SafeUser } from "./auth.types";
import {
  RegisterInput,
  VerifyEmailInput,
  LoginInput,
  ResetPasswordInput,
} from "./auth.schema";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { UnauthorizedError } from "../../shared/errors/unauthorized-error";
import { ForbiddenError } from "../../shared/errors/forbidden-error";
import { ConflictError } from "../../shared/errors/conflict-error";
import { emailService, IEmailProvider } from "../../infrastructure/email";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

export class AuthService {
  private repo: AuthRepository;
  private mailer: IEmailProvider;
  private googleClient: OAuth2Client | null = null;

  constructor(repo = authRepository, mailer = emailService) {
    this.repo = repo;
    this.mailer = mailer;

    if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
      this.googleClient = new OAuth2Client(
        env.GOOGLE_CLIENT_ID,
        env.GOOGLE_CLIENT_SECRET,
        env.GOOGLE_CALLBACK_URL
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Helper Cryptographic Utilities
  // ---------------------------------------------------------------------------

  private hashOtp(otp: string): string {
    return crypto.createHash("sha256").update(otp).digest("hex");
  }

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  private generate6DigitOtp(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  private generateTokens(
    userId: string,
    email: string,
    roles: string[],
    permissions: string[]
  ): { tokens: AuthTokens; tokenHash: string; familyId: string; expiresAt: Date } {
    const accessToken = jwt.sign(
      {
        userId,
        email,
        roles,
        permissions,
      },
      env.JWT_SECRET,
      { expiresIn: AuthConstants.ACCESS_TOKEN_EXPIRY }
    );

    const rawRefreshToken = crypto.randomBytes(40).toString("hex");
    const tokenHash = this.hashToken(rawRefreshToken);
    const familyId = crypto.randomUUID();
    const expiresAt = new Date(
      Date.now() + AuthConstants.REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    );

    return {
      tokens: {
        accessToken,
        refreshToken: rawRefreshToken,
        expiresIn: AuthConstants.ACCESS_TOKEN_EXPIRY,
      },
      tokenHash,
      familyId,
      expiresAt,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. Email/Password Registration
  // ---------------------------------------------------------------------------

  public async register(input: RegisterInput): Promise<{ message: string; email: string }> {
    const email = input.email.toLowerCase().trim();

    const existingUser = await this.repo.findByEmail(email);
    if (existingUser) {
      if (existingUser.status === AuthConstants.ACCOUNT_STATUS.ACTIVE) {
        throw new ConflictError("An account with this email address already exists");
      }

      // If pending verification, update password and resend fresh OTP
      const passwordHash = await bcrypt.hash(input.password, 10);
      await this.repo.updatePassword(existingUser.id, passwordHash);
      await this.repo.invalidateActiveChallenges(
        existingUser.id,
        AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION
      );

      const otp = this.generate6DigitOtp();
      const otpHash = this.hashOtp(otp);
      const expiresAt = new Date(
        Date.now() + AuthConstants.OTP_EXPIRY_MINUTES * 60 * 1000
      );

      await this.repo.createVerificationChallenge({
        userId: existingUser.id,
        email,
        type: AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION,
        otpHash,
        expiresAt,
      });

      await this.mailer.sendVerificationOtpEmail(
        email,
        otp,
        AuthConstants.OTP_EXPIRY_MINUTES
      );

      return {
        message: "Registration updated. Please check your email for the verification code.",
        email,
      };
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await this.repo.createUser({
      name: input.name.trim(),
      email,
      passwordHash,
      status: AuthConstants.ACCOUNT_STATUS.PENDING_VERIFICATION,
    });

    const otp = this.generate6DigitOtp();
    const otpHash = this.hashOtp(otp);
    const expiresAt = new Date(
      Date.now() + AuthConstants.OTP_EXPIRY_MINUTES * 60 * 1000
    );

    await this.repo.createVerificationChallenge({
      userId: user.id,
      email,
      type: AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION,
      otpHash,
      expiresAt,
    });

    await this.mailer.sendVerificationOtpEmail(
      email,
      otp,
      AuthConstants.OTP_EXPIRY_MINUTES
    );

    return {
      message: "Registration successful. Please check your email for the verification code.",
      email,
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Email OTP Verification
  // ---------------------------------------------------------------------------

  public async verifyEmail(input: VerifyEmailInput): Promise<AuthResult> {
    const email = input.email.toLowerCase().trim();

    const challenge = await this.repo.findActiveChallenge(
      email,
      AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION
    );

    if (!challenge) {
      throw new BadRequestError(
        "Verification code has expired or is invalid. Please request a new code."
      );
    }

    if (challenge.failedAttempts >= challenge.maxAttempts) {
      throw new BadRequestError(
        "Maximum verification attempts exceeded. Please request a new code."
      );
    }

    const submittedOtpHash = this.hashOtp(input.otp.trim());
    if (submittedOtpHash !== challenge.otpHash) {
      await this.repo.incrementChallengeFailedAttempts(challenge.id);
      throw new BadRequestError("Invalid verification code. Please check and try again.");
    }

    // Atomically consume challenge and activate account
    await this.repo.consumeChallenge(challenge.id);
    const updatedUser = await this.repo.activateUser(challenge.userId);

    const safeUser = toSafeUser(updatedUser);
    const { tokens, tokenHash, familyId, expiresAt } = this.generateTokens(
      safeUser.id,
      safeUser.email,
      safeUser.roles,
      safeUser.permissions
    );

    await this.repo.createRefreshToken({
      userId: safeUser.id,
      tokenHash,
      familyId,
      expiresAt,
    });

    logger.info("User account activated successfully via email OTP", {
      userId: safeUser.id,
      email: safeUser.email,
    });

    return {
      user: safeUser,
      tokens,
    };
  }

  // ---------------------------------------------------------------------------
  // 3. Resend Verification OTP
  // ---------------------------------------------------------------------------

  public async resendVerificationOtp(emailInput: string): Promise<{ message: string }> {
    const email = emailInput.toLowerCase().trim();

    const user = await this.repo.findByEmail(email);
    // Generic response if user not found or already verified to avoid account enumeration
    if (!user || user.status === AuthConstants.ACCOUNT_STATUS.ACTIVE) {
      return {
        message:
          "If an unverified account exists with this email, a verification code has been sent.",
      };
    }

    const latestChallenge = await this.repo.findLatestChallenge(
      email,
      AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION
    );

    if (latestChallenge) {
      const elapsedSeconds =
        (Date.now() - latestChallenge.lastSentAt.getTime()) / 1000;
      if (elapsedSeconds < AuthConstants.OTP_RESEND_COOLDOWN_SECONDS) {
        const remaining = Math.ceil(
          AuthConstants.OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds
        );
        throw new BadRequestError(
          `Please wait ${remaining} seconds before requesting another verification code.`
        );
      }
    }

    await this.repo.invalidateActiveChallenges(
      user.id,
      AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION
    );

    const otp = this.generate6DigitOtp();
    const otpHash = this.hashOtp(otp);
    const expiresAt = new Date(
      Date.now() + AuthConstants.OTP_EXPIRY_MINUTES * 60 * 1000
    );

    await this.repo.createVerificationChallenge({
      userId: user.id,
      email,
      type: AuthConstants.CHALLENGE_TYPE.EMAIL_VERIFICATION,
      otpHash,
      expiresAt,
    });

    await this.mailer.sendVerificationOtpEmail(
      email,
      otp,
      AuthConstants.OTP_EXPIRY_MINUTES
    );

    return {
      message: "A new verification code has been sent to your email.",
    };
  }

  // ---------------------------------------------------------------------------
  // 4. Email/Password Login
  // ---------------------------------------------------------------------------

  public async login(input: LoginInput): Promise<AuthResult> {
    const email = input.email.toLowerCase().trim();

    const user = await this.repo.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    if (!user.passwordHash) {
      throw new UnauthorizedError(
        "This account uses Google Sign-In. Please sign in with Google."
      );
    }

    const passwordMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedError("Invalid email or password");
    }

    if (user.status === AuthConstants.ACCOUNT_STATUS.PENDING_VERIFICATION) {
      throw new ForbiddenError(
        "Email address has not been verified. Please verify your email before logging in."
      );
    }

    if (user.status === AuthConstants.ACCOUNT_STATUS.SUSPENDED) {
      throw new ForbiddenError(
        "Your account has been suspended. Please contact the administrator."
      );
    }

    const safeUser = toSafeUser(user);
    const { tokens, tokenHash, familyId, expiresAt } = this.generateTokens(
      safeUser.id,
      safeUser.email,
      safeUser.roles,
      safeUser.permissions
    );

    await this.repo.createRefreshToken({
      userId: safeUser.id,
      tokenHash,
      familyId,
      expiresAt,
    });

    return {
      user: safeUser,
      tokens,
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Token Refresh & Rotation
  // ---------------------------------------------------------------------------

  public async refreshTokens(rawRefreshToken: string): Promise<AuthTokens> {
    const tokenHash = this.hashToken(rawRefreshToken);
    const storedToken = await this.repo.findRefreshToken(tokenHash);

    if (!storedToken) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    // Reuse detection: If token was already revoked, revoke the whole family
    if (storedToken.isRevoked) {
      await this.repo.revokeRefreshTokenFamily(storedToken.familyId);
      logger.warn("Reused refresh token detected. Revoked token family", {
        userId: storedToken.userId,
        familyId: storedToken.familyId,
      });
      throw new UnauthorizedError("Session has been terminated due to duplicate token use");
    }

    if (storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError("Refresh token has expired");
    }

    // Revoke the consumed refresh token
    await this.repo.revokeRefreshTokenFamily(storedToken.familyId);

    const safeUser = toSafeUser(storedToken.user);
    const { tokens, tokenHash: newHash, familyId: newFamily, expiresAt: newExpiry } =
      this.generateTokens(
        safeUser.id,
        safeUser.email,
        safeUser.roles,
        safeUser.permissions
      );

    await this.repo.createRefreshToken({
      userId: safeUser.id,
      tokenHash: newHash,
      familyId: newFamily,
      expiresAt: newExpiry,
    });

    return tokens;
  }

  // ---------------------------------------------------------------------------
  // 6. Logout
  // ---------------------------------------------------------------------------

  public async logout(rawRefreshToken?: string, userId?: string): Promise<void> {
    if (rawRefreshToken) {
      const tokenHash = this.hashToken(rawRefreshToken);
      const stored = await this.repo.findRefreshToken(tokenHash);
      if (stored) {
        await this.repo.revokeRefreshTokenFamily(stored.familyId);
      }
    } else if (userId) {
      await this.repo.revokeUserRefreshTokens(userId);
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Get Current User
  // ---------------------------------------------------------------------------

  public async getMe(userId: string): Promise<SafeUser> {
    const user = await this.repo.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User account not found");
    }
    return toSafeUser(user);
  }

  // ---------------------------------------------------------------------------
  // 8. Google OAuth 2.0 / OIDC
  // ---------------------------------------------------------------------------

  public getGoogleAuthUrl(): string {
    if (!this.googleClient) {
      throw new BadRequestError("Google OAuth is not configured on this server");
    }

    const state = crypto.randomBytes(16).toString("hex");

    return this.googleClient.generateAuthUrl({
      access_type: "offline",
      scope: ["openid", "profile", "email"],
      state,
      prompt: "consent",
    });
  }

  public async handleGoogleCallback(code: string): Promise<AuthResult> {
    if (!this.googleClient) {
      throw new BadRequestError("Google OAuth is not configured on this server");
    }

    let tokens;
    try {
      const response = await this.googleClient.getToken(code);
      tokens = response.tokens;
    } catch (error) {
      logger.error("Failed to exchange Google OAuth code for tokens", { error });
      throw new BadRequestError("Invalid or expired Google authorization code");
    }

    if (!tokens.id_token) {
      throw new BadRequestError("Missing OpenID Connect ID token from Google");
    }

    let ticket;
    try {
      ticket = await this.googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: env.GOOGLE_CLIENT_ID,
      });
    } catch (verifyError) {
      logger.error("Failed to verify Google ID token", { verifyError });
      throw new UnauthorizedError("Google ID token verification failed");
    }

    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email) {
      throw new UnauthorizedError("Incomplete Google profile payload");
    }

    if (!payload.email_verified) {
      throw new BadRequestError("Google account email is not verified by Google");
    }

    const providerUserId = payload.sub;
    const email = payload.email.toLowerCase().trim();
    const name = payload.name || "Google User";

    // 1. Check if OAuth identity already linked
    const existingIdentity = await this.repo.findOAuthIdentity("google", providerUserId);
    if (existingIdentity) {
      const user = existingIdentity.user;
      if (user.status === AuthConstants.ACCOUNT_STATUS.SUSPENDED) {
        throw new ForbiddenError("Your account has been suspended");
      }

      const safeUser = toSafeUser(user);
      const { tokens: authTokens, tokenHash, familyId, expiresAt } = this.generateTokens(
        safeUser.id,
        safeUser.email,
        safeUser.roles,
        safeUser.permissions
      );

      await this.repo.createRefreshToken({
        userId: safeUser.id,
        tokenHash,
        familyId,
        expiresAt,
      });

      return {
        user: safeUser,
        tokens: authTokens,
      };
    }

    // 2. Check if a user with matching email already exists without Google identity
    const existingUser = await this.repo.findByEmail(email);
    if (existingUser) {
      throw new ConflictError(
        "An account with this email already exists with password authentication. Please log in with your password to link your Google account."
      );
    }

    // 3. New Google User Registration (activated automatically, no SMTP OTP needed)
    const newUser = await this.repo.createUser({
      name,
      email,
      status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
      emailVerifiedAt: new Date(),
    });

    await this.repo.linkOAuthIdentity(newUser.id, {
      provider: "google",
      providerUserId,
      email,
    });

    const safeUser = toSafeUser(newUser);
    const { tokens: authTokens, tokenHash, familyId, expiresAt } = this.generateTokens(
      safeUser.id,
      safeUser.email,
      safeUser.roles,
      safeUser.permissions
    );

    await this.repo.createRefreshToken({
      userId: safeUser.id,
      tokenHash,
      familyId,
      expiresAt,
    });

    logger.info("New user registered and authenticated via Google OAuth", {
      userId: safeUser.id,
      email: safeUser.email,
    });

    return {
      user: safeUser,
      tokens: authTokens,
    };
  }

  // ---------------------------------------------------------------------------
  // 9. Password Recovery (Forgot & Reset Password)
  // ---------------------------------------------------------------------------

  public async forgotPassword(emailInput: string): Promise<{ message: string }> {
    const email = emailInput.toLowerCase().trim();

    const user = await this.repo.findByEmail(email);
    // Generic response to prevent email enumeration
    if (!user || !user.passwordHash) {
      return {
        message:
          "If an account exists with this email, a password reset code has been sent.",
      };
    }

    await this.repo.invalidateActiveChallenges(
      user.id,
      AuthConstants.CHALLENGE_TYPE.PASSWORD_RESET
    );

    const otp = this.generate6DigitOtp();
    const otpHash = this.hashOtp(otp);
    const expiresAt = new Date(
      Date.now() + AuthConstants.OTP_EXPIRY_MINUTES * 60 * 1000
    );

    await this.repo.createVerificationChallenge({
      userId: user.id,
      email,
      type: AuthConstants.CHALLENGE_TYPE.PASSWORD_RESET,
      otpHash,
      expiresAt,
    });

    await this.mailer.sendPasswordResetOtpEmail(
      email,
      otp,
      AuthConstants.OTP_EXPIRY_MINUTES
    );

    return {
      message:
        "If an account exists with this email, a password reset code has been sent.",
    };
  }

  public async resetPassword(input: ResetPasswordInput): Promise<{ message: string }> {
    const email = input.email.toLowerCase().trim();

    const challenge = await this.repo.findActiveChallenge(
      email,
      AuthConstants.CHALLENGE_TYPE.PASSWORD_RESET
    );

    if (!challenge) {
      throw new BadRequestError(
        "Reset code has expired or is invalid. Please request a new code."
      );
    }

    if (challenge.failedAttempts >= challenge.maxAttempts) {
      throw new BadRequestError(
        "Maximum reset attempts exceeded. Please request a new code."
      );
    }

    const submittedOtpHash = this.hashOtp(input.otp.trim());
    if (submittedOtpHash !== challenge.otpHash) {
      await this.repo.incrementChallengeFailedAttempts(challenge.id);
      throw new BadRequestError("Invalid reset code. Please check and try again.");
    }

    // Hash new password and update
    const newPasswordHash = await bcrypt.hash(input.newPassword, 10);
    await this.repo.updatePassword(challenge.userId, newPasswordHash);

    // Consume challenge and revoke all previous sessions/refresh tokens for security
    await this.repo.consumeChallenge(challenge.id);
    await this.repo.revokeUserRefreshTokens(challenge.userId);

    logger.info("Password successfully reset and sessions revoked", {
      userId: challenge.userId,
    });

    return {
      message: "Password has been reset successfully. Please log in with your new password.",
    };
  }
}

export const authService = new AuthService();
