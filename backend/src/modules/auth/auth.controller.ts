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
      const result = await authService.verifyOtp(req.body);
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
}
