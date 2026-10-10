import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { AuthService } from "../../src/modules/auth/auth.service";
import { AuthRepository } from "../../src/modules/auth/auth.repository";
import { IEmailProvider } from "../../src/infrastructure/email/email.interface";
import { AuthConstants } from "../../src/modules/auth/auth.constants";
import { ConflictError } from "../../src/shared/errors/conflict-error";
import { BadRequestError } from "../../src/shared/errors/bad-request-error";
import { UnauthorizedError } from "../../src/shared/errors/unauthorized-error";
import { ForbiddenError } from "../../src/shared/errors/forbidden-error";

describe("AuthService Unit Tests", () => {
  let authService: AuthService;
  let mockRepo: Partial<AuthRepository>;
  let mockMailer: Partial<IEmailProvider>;

  beforeEach(() => {
    vi.restoreAllMocks();

    mockRepo = {
      findByEmail: vi.fn(),
      findById: vi.fn(),
      createUser: vi.fn(),
      activateUser: vi.fn(),
      updatePassword: vi.fn(),
      findOAuthIdentity: vi.fn(),
      linkOAuthIdentity: vi.fn(),
      findActiveChallenge: vi.fn(),
      findLatestChallenge: vi.fn(),
      invalidateActiveChallenges: vi.fn(),
      createVerificationChallenge: vi.fn(),
      incrementChallengeFailedAttempts: vi.fn(),
      consumeChallenge: vi.fn(),
      createRefreshToken: vi.fn(),
      findRefreshToken: vi.fn(),
      revokeRefreshTokenFamily: vi.fn(),
      revokeUserRefreshTokens: vi.fn(),
    };

    mockMailer = {
      sendVerificationOtpEmail: vi.fn().mockResolvedValue({ messageId: "msg_123" }),
      sendPasswordResetOtpEmail: vi.fn().mockResolvedValue({ messageId: "msg_456" }),
    };

    authService = new AuthService(
      mockRepo as AuthRepository,
      mockMailer as IEmailProvider
    );
  });

  // ---------------------------------------------------------------------------
  // 1. Registration
  // ---------------------------------------------------------------------------
  describe("Registration Flow", () => {
    it("should successfully register a new user and dispatch email OTP", async () => {
      mockRepo.findByEmail = vi.fn().mockResolvedValue(null);
      mockRepo.createUser = vi.fn().mockResolvedValue({
        id: "user-1",
        name: "Test User",
        email: "test@campus.edu",
        status: AuthConstants.ACCOUNT_STATUS.PENDING_VERIFICATION,
        emailVerifiedAt: null,
        createdAt: new Date(),
        userRoles: [{ role: { name: "MEMBER" } }],
      });

      const result = await authService.register({
        name: "Test User",
        email: "test@campus.edu",
        password: "Password123",
      });

      expect(mockRepo.createUser).toHaveBeenCalled();
      expect(mockRepo.createVerificationChallenge).toHaveBeenCalled();
      expect(mockMailer.sendVerificationOtpEmail).toHaveBeenCalledWith(
        "test@campus.edu",
        expect.stringMatching(/^\d{6}$/),
        AuthConstants.OTP_EXPIRY_MINUTES
      );
      expect(result.message).toContain("Registration successful");
      expect(result.email).toBe("test@campus.edu");
      // Verify OTP is NEVER returned in response
      expect((result as Record<string, unknown>).otp).toBeUndefined();
    });

    it("should throw ConflictError if email is already active", async () => {
      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "existing-user",
        email: "active@campus.edu",
        status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
      });

      await expect(
        authService.register({
          name: "Test",
          email: "active@campus.edu",
          password: "Password123",
        })
      ).rejects.toThrow(ConflictError);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Email OTP Verification
  // ---------------------------------------------------------------------------
  describe("Email Verification Flow", () => {
    it("should successfully verify OTP, activate account, and return tokens", async () => {
      const plainOtp = "123456";
      const crypto = await import("crypto");
      const otpHash = crypto.createHash("sha256").update(plainOtp).digest("hex");

      mockRepo.findActiveChallenge = vi.fn().mockResolvedValue({
        id: "chal-1",
        userId: "user-1",
        email: "user@campus.edu",
        otpHash,
        failedAttempts: 0,
        maxAttempts: 5,
        expiresAt: new Date(Date.now() + 10000),
      });

      mockRepo.activateUser = vi.fn().mockResolvedValue({
        id: "user-1",
        name: "User One",
        email: "user@campus.edu",
        status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
        emailVerifiedAt: new Date(),
        createdAt: new Date(),
        userRoles: [{ role: { name: "MEMBER" } }],
      });

      const result = await authService.verifyEmail({
        email: "user@campus.edu",
        otp: plainOtp,
      });

      expect(mockRepo.consumeChallenge).toHaveBeenCalledWith("chal-1");
      expect(mockRepo.activateUser).toHaveBeenCalledWith("user-1");
      expect(result.user.status).toBe(AuthConstants.ACCOUNT_STATUS.ACTIVE);
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
      expect(mockRepo.createRefreshToken).toHaveBeenCalled();
    });

    it("should reject incorrect OTP and increment failed attempts", async () => {
      mockRepo.findActiveChallenge = vi.fn().mockResolvedValue({
        id: "chal-1",
        userId: "user-1",
        email: "user@campus.edu",
        otpHash: "hash_for_correct_otp",
        failedAttempts: 0,
        maxAttempts: 5,
        expiresAt: new Date(Date.now() + 10000),
      });

      await expect(
        authService.verifyEmail({
          email: "user@campus.edu",
          otp: "000000",
        })
      ).rejects.toThrow(BadRequestError);

      expect(mockRepo.incrementChallengeFailedAttempts).toHaveBeenCalledWith("chal-1");
      expect(mockRepo.consumeChallenge).not.toHaveBeenCalled();
    });

    it("should reject expired or missing challenge", async () => {
      mockRepo.findActiveChallenge = vi.fn().mockResolvedValue(null);

      await expect(
        authService.verifyEmail({
          email: "user@campus.edu",
          otp: "123456",
        })
      ).rejects.toThrow(BadRequestError);
    });

    it("should reject verification if max attempts exceeded", async () => {
      mockRepo.findActiveChallenge = vi.fn().mockResolvedValue({
        id: "chal-1",
        failedAttempts: 5,
        maxAttempts: 5,
      });

      await expect(
        authService.verifyEmail({
          email: "user@campus.edu",
          otp: "123456",
        })
      ).rejects.toThrow(/Maximum verification attempts exceeded/);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Login
  // ---------------------------------------------------------------------------
  describe("Login Flow", () => {
    it("should authenticate active user with correct password", async () => {
      const password = "Password123";
      const passwordHash = await bcrypt.hash(password, 10);

      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "user-1",
        name: "Alice",
        email: "alice@campus.edu",
        passwordHash,
        status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
        emailVerifiedAt: new Date(),
        createdAt: new Date(),
        userRoles: [{ role: { name: "MEMBER" } }],
      });

      const result = await authService.login({
        email: "alice@campus.edu",
        password,
      });

      expect(result.user.email).toBe("alice@campus.edu");
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
      expect((result.user as Record<string, unknown>).passwordHash).toBeUndefined();
    });

    it("should reject login if password does not match", async () => {
      const passwordHash = await bcrypt.hash("CorrectPassword123", 10);

      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "user-1",
        passwordHash,
        status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
      });

      await expect(
        authService.login({
          email: "alice@campus.edu",
          password: "WrongPassword!",
        })
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should reject login if account is unverified", async () => {
      const passwordHash = await bcrypt.hash("Password123", 10);

      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "user-1",
        passwordHash,
        status: AuthConstants.ACCOUNT_STATUS.PENDING_VERIFICATION,
      });

      await expect(
        authService.login({
          email: "alice@campus.edu",
          password: "Password123",
        })
      ).rejects.toThrow(ForbiddenError);
    });

    it("should reject login if account is suspended", async () => {
      const passwordHash = await bcrypt.hash("Password123", 10);

      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "user-1",
        passwordHash,
        status: AuthConstants.ACCOUNT_STATUS.SUSPENDED,
      });

      await expect(
        authService.login({
          email: "alice@campus.edu",
          password: "Password123",
        })
      ).rejects.toThrow(ForbiddenError);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Token Refresh & Reuse Detection
  // ---------------------------------------------------------------------------
  describe("Token Refresh & Rotation", () => {
    it("should refresh tokens and revoke old token family upon reuse", async () => {
      mockRepo.findRefreshToken = vi.fn().mockResolvedValue({
        id: "tok-1",
        userId: "user-1",
        familyId: "fam-1",
        isRevoked: true, // Already consumed/revoked!
        expiresAt: new Date(Date.now() + 10000),
      });

      await expect(
        authService.refreshTokens("reused-refresh-token")
      ).rejects.toThrow(UnauthorizedError);

      expect(mockRepo.revokeRefreshTokenFamily).toHaveBeenCalledWith("fam-1");
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Password Recovery
  // ---------------------------------------------------------------------------
  describe("Password Recovery Flow", () => {
    it("should send password reset OTP for valid account", async () => {
      mockRepo.findByEmail = vi.fn().mockResolvedValue({
        id: "user-1",
        email: "bob@campus.edu",
        passwordHash: "existing_hash",
      });

      const result = await authService.forgotPassword("bob@campus.edu");

      expect(mockMailer.sendPasswordResetOtpEmail).toHaveBeenCalled();
      expect(result.message).toContain("password reset code has been sent");
    });

    it("should reset password and revoke previous sessions on valid reset OTP", async () => {
      const crypto = await import("crypto");
      const otpHash = crypto.createHash("sha256").update("654321").digest("hex");

      mockRepo.findActiveChallenge = vi.fn().mockResolvedValue({
        id: "chal-2",
        userId: "user-1",
        email: "bob@campus.edu",
        otpHash,
        failedAttempts: 0,
        maxAttempts: 5,
        expiresAt: new Date(Date.now() + 10000),
      });

      const result = await authService.resetPassword({
        email: "bob@campus.edu",
        otp: "654321",
        newPassword: "NewSecurePassword999",
      });

      expect(mockRepo.updatePassword).toHaveBeenCalled();
      expect(mockRepo.consumeChallenge).toHaveBeenCalledWith("chal-2");
      expect(mockRepo.revokeUserRefreshTokens).toHaveBeenCalledWith("user-1");
      expect(result.message).toContain("Password has been reset successfully");
    });
  });
});
