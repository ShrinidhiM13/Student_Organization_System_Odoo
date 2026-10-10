import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { authService } from "../../src/modules/auth/auth.service";
import { env } from "../../src/config/env";

describe("Auth Endpoints Integration Tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/auth/register", () => {
    it("should reject registration with weak password (422)", async () => {
      const res = await request(app).post("/api/v1/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "weak",
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(res.body.error.details.some((d: { field: string }) => d.field === "password")).toBe(true);
    });

    it("should accept valid registration input and return 201", async () => {
      vi.spyOn(authService, "register").mockResolvedValueOnce({
        message: "Registration successful. Please check your email for the verification code.",
        email: "newuser@campus.edu",
      });

      const res = await request(app).post("/api/v1/auth/register").send({
        name: "New User",
        email: "newuser@campus.edu",
        password: "StrongPassword123",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe("newuser@campus.edu");
    });
  });

  describe("POST /api/v1/auth/verify-email", () => {
    it("should reject non-6-digit OTP format (422)", async () => {
      const res = await request(app).post("/api/v1/auth/verify-email").send({
        email: "user@campus.edu",
        otp: "123", // too short
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should successfully verify email and set refresh token cookie (200)", async () => {
      vi.spyOn(authService, "verifyEmail").mockResolvedValueOnce({
        user: {
          id: "u-123",
          name: "Verified User",
          email: "user@campus.edu",
          status: "ACTIVE",
          emailVerifiedAt: new Date(),
          createdAt: new Date(),
          roles: ["MEMBER"],
          permissions: [],
        },
        tokens: {
          accessToken: "mock.access.token",
          refreshToken: "mock.refresh.token",
          expiresIn: "15m",
        },
      });

      const res = await request(app).post("/api/v1/auth/verify-email").send({
        email: "user@campus.edu",
        otp: "123456",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.tokens.accessToken).toBe("mock.access.token");
      expect(res.headers["set-cookie"]).toBeDefined();
    });
  });

  describe("POST /api/v1/auth/login", () => {
    it("should authenticate and return user with tokens", async () => {
      vi.spyOn(authService, "login").mockResolvedValueOnce({
        user: {
          id: "u-123",
          name: "Logged In User",
          email: "login@campus.edu",
          status: "ACTIVE",
          emailVerifiedAt: new Date(),
          createdAt: new Date(),
          roles: ["MEMBER"],
          permissions: ["members.read"],
        },
        tokens: {
          accessToken: "jwt.access.token",
          refreshToken: "random.refresh.token",
          expiresIn: "15m",
        },
      });

      const res = await request(app).post("/api/v1/auth/login").send({
        email: "login@campus.edu",
        password: "ValidPassword123",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("login@campus.edu");
      expect(res.body.data.tokens.accessToken).toBe("jwt.access.token");
    });
  });

  describe("GET /api/v1/auth/me", () => {
    it("should reject request without Bearer token (401)", async () => {
      const res = await request(app).get("/api/v1/auth/me");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("UNAUTHORIZED");
    });

    it("should return current user when valid Bearer token provided (200)", async () => {
      const testToken = jwt.sign(
        {
          userId: "user-999",
          email: "student@campus.edu",
          roles: ["MEMBER"],
          permissions: [],
        },
        env.JWT_SECRET,
        { expiresIn: "15m" }
      );

      vi.spyOn(authService, "getMe").mockResolvedValueOnce({
        id: "user-999",
        name: "Student",
        email: "student@campus.edu",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        createdAt: new Date(),
        roles: ["MEMBER"],
        permissions: [],
      });

      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("student@campus.edu");
    });
  });

  describe("POST /api/v1/auth/logout", () => {
    it("should clear cookie and return success message", async () => {
      vi.spyOn(authService, "logout").mockResolvedValueOnce();

      const res = await request(app).post("/api/v1/auth/logout");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.message).toBe("Successfully logged out");
    });
  });

  describe("POST /api/v1/auth/send-otp", () => {
    it("should reject invalid email (422)", async () => {
      const res = await request(app).post("/api/v1/auth/send-otp").send({
        email: "invalid-email",
        type: "LOGIN",
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should accept valid email and return 200", async () => {
      vi.spyOn(authService, "sendLoginOtp").mockResolvedValueOnce({
        message: "If an active account exists with this email, a login verification code has been sent.",
      });

      const res = await request(app).post("/api/v1/auth/send-otp").send({
        email: "student@campus.edu",
        type: "LOGIN",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.message).toContain("login verification code has been sent");
    });
  });

  describe("POST /api/v1/auth/login-otp", () => {
    it("should reject non-6-digit OTP (422)", async () => {
      const res = await request(app).post("/api/v1/auth/login-otp").send({
        email: "student@campus.edu",
        otp: "123", // invalid length
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should successfully log in with valid OTP and set cookie (200)", async () => {
      vi.spyOn(authService, "loginWithOtp").mockResolvedValueOnce({
        user: {
          id: "u-456",
          name: "OTP Student",
          email: "student@campus.edu",
          status: "ACTIVE",
          emailVerifiedAt: new Date(),
          createdAt: new Date(),
          roles: ["MEMBER"],
          permissions: [],
        },
        tokens: {
          accessToken: "sample_access_token",
          refreshToken: "sample_refresh_token",
          expiresIn: "15m",
        },
      });

      const res = await request(app).post("/api/v1/auth/login-otp").send({
        email: "student@campus.edu",
        otp: "123456",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("student@campus.edu");
      expect(res.body.data.tokens.accessToken).toBe("sample_access_token");
      expect(res.headers["set-cookie"]).toBeDefined();
    });
  });
});

