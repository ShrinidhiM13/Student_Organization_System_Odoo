import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../shared/middlewares/validate';
import {
  signupSchema,
  verifyOtpSchema,
  resendOtpSchema,
  loginSchema,
  googleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation';
import { requireAuth } from '../../shared/middlewares/auth';
import { authRateLimiter } from '../../shared/middlewares/rateLimiter';

const router = Router();
const controller = new AuthController();

router.post('/signup', authRateLimiter, validate(signupSchema), controller.signup);
router.post('/register', authRateLimiter, validate(signupSchema), controller.signup);
router.post('/verify-otp', authRateLimiter, validate(verifyOtpSchema), controller.verifyOtp);
router.post('/resend-otp', authRateLimiter, validate(resendOtpSchema), controller.resendOtp);
router.post('/login', authRateLimiter, validate(loginSchema), controller.login);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), controller.resetPassword);
router.get('/google/url', controller.getGoogleAuthUrl);
router.get('/google/callback', controller.googleCallback);
router.get('/callback/google', controller.googleCallback);
router.post('/google/verify', controller.verifyGoogleToken);
router.post('/google', validate(googleAuthSchema), controller.googleAuth);
router.get('/me', requireAuth, controller.getMe);

export default router;
