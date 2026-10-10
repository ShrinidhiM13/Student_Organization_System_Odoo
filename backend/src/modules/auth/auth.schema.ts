import { z } from "zod";
import { AuthConstants } from "./auth.constants";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(100, { message: "Name cannot exceed 100 characters" }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  password: z
    .string()
    .min(AuthConstants.PASSWORD_MIN_LENGTH, {
      message: `Password must be at least ${AuthConstants.PASSWORD_MIN_LENGTH} characters`,
    })
    .max(AuthConstants.PASSWORD_MAX_LENGTH, {
      message: `Password cannot exceed ${AuthConstants.PASSWORD_MAX_LENGTH} characters`,
    })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const verifyEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Verification OTP must be a 6-digit numeric code" }),
});

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const resendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
});

export type ResendOtpInput = z.infer<typeof resendOtpSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  password: z.string().min(1, { message: "Password is required" }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Reset code must be a 6-digit numeric code" }),
  newPassword: z
    .string()
    .min(AuthConstants.PASSWORD_MIN_LENGTH, {
      message: `Password must be at least ${AuthConstants.PASSWORD_MIN_LENGTH} characters`,
    })
    .max(AuthConstants.PASSWORD_MAX_LENGTH, {
      message: `Password cannot exceed ${AuthConstants.PASSWORD_MAX_LENGTH} characters`,
    })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const googleCallbackQuerySchema = z.object({
  code: z.string().min(1, { message: "Authorization code is required" }).optional(),
  state: z.string().optional(),
  error: z.string().optional(),
});

export type GoogleCallbackQuery = z.infer<typeof googleCallbackQuerySchema>;

export const sendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  type: z
    .enum(["LOGIN", "EMAIL_VERIFICATION", "PASSWORD_RESET"])
    .optional()
    .default("LOGIN"),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;

export const loginWithOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "A valid email address is required" }),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Login code must be a 6-digit numeric code" }),
});

export type LoginWithOtpInput = z.infer<typeof loginWithOtpSchema>;

