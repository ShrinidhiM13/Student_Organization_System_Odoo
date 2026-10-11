import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../shared/utils/response';
import { env } from '../../config/env';

const authService = new AuthService();

const OTP_COOKIE_NAME = 'otp_session';
const OTP_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 5 * 60 * 1000, // 5 minutes
  path: '/',
};

export class AuthController {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body);
      if (result.sessionId) {
        res.cookie(OTP_COOKIE_NAME, result.sessionId, OTP_COOKIE_OPTIONS);
      }
      return sendSuccess({
        res,
        statusCode: 201,
        message: result.message,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const code = req.body.code || req.body.otp;
      const sessionId =
        req.cookies?.[OTP_COOKIE_NAME] ||
        (req.headers['x-otp-session'] as string) ||
        req.body.sessionId;

      const result = await authService.verifyOtp({
        ...req.body,
        code,
        sessionId: typeof sessionId === 'string' ? sessionId : undefined,
      });

      // Clear cookie upon successful verification
      res.clearCookie(OTP_COOKIE_NAME, { path: '/' });

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Email verified successfully.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async resendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resendOtp(req.body.email, req.body.type);
      if (result.sessionId) {
        res.cookie(OTP_COOKIE_NAME, result.sessionId, OTP_COOKIE_OPTIONS);
      }
      return sendSuccess({
        res,
        statusCode: 200,
        message: result.message,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Logged in successfully.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  getGoogleAuthUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const incomingOrigin = (req.query.origin as string) || req.get('origin') || req.get('referer');
      const host = req.get('host') || '';
      const isLocal =
        (incomingOrigin && (incomingOrigin.includes('localhost') || incomingOrigin.includes('127.0.0.1'))) ||
        host.includes('localhost') ||
        host.includes('127.0.0.1');

      let redirectUri: string;
      if (req.query.redirectUri) {
        redirectUri = req.query.redirectUri as string;
      } else if (isLocal) {
        const port = host.split(':')[1] || '5000';
        redirectUri = `http://localhost:${port}/api/auth/google/callback`;
      } else {
        redirectUri = env.GOOGLE_CALLBACK_URL || `${env.APP_URL}/api/auth/google/callback`;
      }

      const url = authService.getGoogleAuthUrl({
        userType: req.query.userType as string,
        redirectUri,
        frontendOrigin: incomingOrigin,
      });
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Google authorization URL generated.',
        data: { url },
      });
    } catch (err) {
      return next(err);
    }
  }

  async googleCallback(req: Request, res: Response, next: NextFunction) {
    let appUrl = 'http://localhost:5173';
    const state = req.query.state as string;
    if (state) {
      try {
        const decoded = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
        if (decoded.frontendOrigin) {
          appUrl = decoded.frontendOrigin.replace(/\/$/, '');
        }
      } catch (_) {}
    } else if (process.env.NEXT_PUBLIC_APP_URL) {
      appUrl = process.env.NEXT_PUBLIC_APP_URL;
    }

    try {
      const code = req.query.code as string;
      const error = req.query.error as string;

      if (error) {
        return res.redirect(`${appUrl}/?error=${encodeURIComponent(error)}`);
      }

      if (!code) {
        return res.redirect(`${appUrl}/?error=${encodeURIComponent('No authorization code received from Google')}`);
      }

      const result = await authService.handleGoogleCallback(code, state);
      return res.redirect(`${appUrl}/?token=${result.token}&google_auth=success`);
    } catch (err: any) {
      console.error('[Google OAuth Callback Error]:', err);
      return res.redirect(`${appUrl}/?error=${encodeURIComponent(err.message || 'Google OAuth failed')}`);
    }
  }

  async verifyGoogleToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { idToken, userType } = req.body;
      const result = await authService.googleAuth({ idToken, userType });
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Google token verified successfully.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async googleAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.googleAuth(req.body);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Google authentication successful.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.getMe(req.user!.id);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Current profile retrieved.',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.forgotPassword(req.body.email);
      if (result.sessionId) {
        res.cookie(OTP_COOKIE_NAME, result.sessionId, OTP_COOKIE_OPTIONS);
      }
      return sendSuccess({
        res,
        statusCode: 200,
        message: result.message,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const sessionId =
        req.cookies?.[OTP_COOKIE_NAME] ||
        (req.headers['x-otp-session'] as string) ||
        req.body.sessionId;

      const result = await authService.resetPassword({
        ...req.body,
        sessionId: typeof sessionId === 'string' ? sessionId : undefined,
      });

      // Clear cookie upon successful password reset
      res.clearCookie(OTP_COOKIE_NAME, { path: '/' });

      return sendSuccess({
        res,
        statusCode: 200,
        message: result.message,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
}
