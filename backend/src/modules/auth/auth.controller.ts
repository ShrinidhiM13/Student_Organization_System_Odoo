import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../shared/utils/response';

const authService = new AuthService();

export class AuthController {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body);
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
      const result = await authService.verifyOtp({
        ...req.body,
        code,
      });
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
      const url = authService.getGoogleAuthUrl({
        userType: req.query.userType as string,
        redirectUri: req.query.redirectUri as string,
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
    try {
      const code = req.query.code as string;
      const state = req.query.state as string;
      const error = req.query.error as string;

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:5173';

      if (error) {
        return res.redirect(`${appUrl}/?error=${encodeURIComponent(error)}`);
      }

      if (!code) {
        return res.redirect(`${appUrl}/?error=${encodeURIComponent('No authorization code received from Google')}`);
      }

      const result = await authService.handleGoogleCallback(code, state);
      return res.redirect(`${appUrl}/?token=${result.token}&google_auth=success`);
    } catch (err: any) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:5173';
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
      const result = await authService.resetPassword(req.body);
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
