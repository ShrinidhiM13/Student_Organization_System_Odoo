import { Router } from "express";
import { authController } from "./auth.controller";
import {
  registerSchema,
  verifyEmailSchema,
  resendOtpSchema,
  sendOtpSchema,
  loginSchema,
  loginWithOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  googleCallbackQuerySchema,
} from "./auth.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authRateLimiter,
  otpRateLimiter,
} from "../../shared/middleware/rate-limiter.middleware";
import { authenticate } from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Registration & Verification
router.post(
  "/register",
  authRateLimiter,
  validateRequest({ body: registerSchema }),
  asyncHandler(authController.register)
);

router.post(
  "/verify-email",
  authRateLimiter,
  validateRequest({ body: verifyEmailSchema }),
  asyncHandler(authController.verifyEmail)
);

router.post(
  "/resend-verification",
  otpRateLimiter,
  validateRequest({ body: resendOtpSchema }),
  asyncHandler(authController.resendVerification)
);

// Generic OTP Dispatch (Login, Verification, Password Reset)
router.post(
  "/send-otp",
  otpRateLimiter,
  validateRequest({ body: sendOtpSchema }),
  asyncHandler(authController.sendOtp)
);

// Login & Session Management
router.post(
  "/login",
  authRateLimiter,
  validateRequest({ body: loginSchema }),
  asyncHandler(authController.login)
);

// Passwordless / OTP-based Login without Google OAuth
router.post(
  "/login-otp",
  authRateLimiter,
  validateRequest({ body: loginWithOtpSchema }),
  asyncHandler(authController.loginWithOtp)
);

router.post("/refresh", asyncHandler(authController.refreshToken));

router.post("/logout", asyncHandler(authController.logout));

// Authenticated Current User
router.get("/me", authenticate, asyncHandler(authController.getMe));

// Google OAuth 2.0 / OIDC
router.get("/google", asyncHandler(authController.getGoogleAuthUrl));

router.get(
  "/google/callback",
  validateRequest({ query: googleCallbackQuerySchema }),
  asyncHandler(authController.handleGoogleCallback)
);

// Password Recovery
router.post(
  "/forgot-password",
  otpRateLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler(authController.forgotPassword)
);

router.post(
  "/reset-password",
  authRateLimiter,
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler(authController.resetPassword)
);

export default router;
