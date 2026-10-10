import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().optional(),
    userType: z.enum(['MEMBER', 'BUYER_VISITOR', 'VOLUNTEER', 'VISITOR']).optional(),
    role: z.enum(['MEMBER', 'BUYER_VISITOR', 'VOLUNTEER', 'VISITOR']).optional(),
  }).refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().email(),
    code: z.string().length(6, 'OTP must be exactly 6 digits').optional(),
    otp: z.string().length(6, 'OTP must be exactly 6 digits').optional(),
    type: z.enum(['SIGNUP', 'PASSWORD_RESET', 'LOGIN']).default('SIGNUP').optional(),
  }).refine((data) => !!(data.code || data.otp), {
    message: 'OTP code is required',
    path: ['code'],
  }),
});

export const resendOtpSchema = z.object({
  body: z.object({
    email: z.string().email(),
    type: z.enum(['SIGNUP', 'PASSWORD_RESET', 'LOGIN']).default('SIGNUP').optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    idToken: z.string().optional(),
    credential: z.string().optional(),
    code: z.string().optional(),
    googleId: z.string().optional(),
    email: z.string().email().optional(),
    name: z.string().optional(),
    avatarUrl: z.string().optional(),
    userType: z.enum(['MEMBER', 'BUYER_VISITOR', 'VOLUNTEER']).optional(),
    redirectUri: z.string().optional(),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    code: z.string().length(6, 'OTP must be exactly 6 digits'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  }),
});
