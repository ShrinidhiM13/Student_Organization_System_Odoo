import { Request, Response } from "express";
import { authService, AuthService } from "./auth.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";
import { AuthConstants } from "./auth.constants";
import { env } from "../../config/env";
import { BadRequestError } from "../../shared/errors/bad-request-error";

export class AuthController {
  private service: AuthService;

  constructor(service = authService) {
    this.service = service;
  }

  private setRefreshTokenCookie(res: Response, refreshToken: string): void {
    res.cookie(AuthConstants.REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: env.isProduction ? "none" : "lax",
      maxAge: AuthConstants.COOKIE_MAX_AGE_MS,
      path: "/api/v1/auth",
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    res.clearCookie(AuthConstants.REFRESH_TOKEN_COOKIE_NAME, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: env.isProduction ? "none" : "lax",
      path: "/api/v1/auth",
    });
  }

  public register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.register(req.body);
    sendSuccess(res, result, HttpStatus.CREATED);
  };

  public verifyEmail = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.verifyEmail(req.body);
    this.setRefreshTokenCookie(res, result.tokens.refreshToken);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public resendVerification = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.resendVerificationOtp(req.body.email);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public sendOtp = async (req: Request, res: Response): Promise<void> => {
    const { email, type } = req.body;
    let result: { message: string };
    if (type === "LOGIN") {
      result = await this.service.sendLoginOtp(email);
    } else if (type === "PASSWORD_RESET") {
      result = await this.service.forgotPassword(email);
    } else {
      result = await this.service.resendVerificationOtp(email);
    }
    sendSuccess(res, result, HttpStatus.OK);
  };

  public login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.login(req.body);
    this.setRefreshTokenCookie(res, result.tokens.refreshToken);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public loginWithOtp = async (req: Request, res: Response): Promise<void> => {
    const { email, otp } = req.body;
    const result = await this.service.loginWithOtp(email, otp);
    this.setRefreshTokenCookie(res, result.tokens.refreshToken);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public refreshToken = async (req: Request, res: Response): Promise<void> => {
    const token =
      req.cookies?.[AuthConstants.REFRESH_TOKEN_COOKIE_NAME] ||
      req.body?.refreshToken;

    if (!token) {
      throw new BadRequestError("Refresh token is required");
    }

    const tokens = await this.service.refreshTokens(token);
    this.setRefreshTokenCookie(res, tokens.refreshToken);
    sendSuccess(res, { tokens }, HttpStatus.OK);
  };

  public logout = async (req: Request, res: Response): Promise<void> => {
    const token =
      req.cookies?.[AuthConstants.REFRESH_TOKEN_COOKIE_NAME] ||
      req.body?.refreshToken;
    const userId = req.user?.id;
    const authHeader = req.headers.authorization;
    const rawAccessToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : undefined;

    await this.service.logout(token, userId, rawAccessToken);
    this.clearRefreshTokenCookie(res);

    sendSuccess(res, { message: "Successfully logged out" }, HttpStatus.OK);
  };

  public getMe = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const user = await this.service.getMe(userId);
    sendSuccess(res, { user }, HttpStatus.OK);
  };

  public getGoogleAuthUrl = async (_req: Request, res: Response): Promise<void> => {
    const authUrl = this.service.getGoogleAuthUrl();
    sendSuccess(res, { authUrl }, HttpStatus.OK);
  };

  public handleGoogleCallback = async (req: Request, res: Response): Promise<void> => {
    const code = req.query.code as string;
    if (!code) {
      throw new BadRequestError("Missing authorization code in Google callback");
    }

    const result = await this.service.handleGoogleCallback(code);
    this.setRefreshTokenCookie(res, result.tokens.refreshToken);

    // If request accepts HTML/Browser redirect, redirect to frontend callback
    if (req.accepts("html") && !req.xhr) {
      const targetUrl = new URL("/auth/callback", env.FRONTEND_URL);
      targetUrl.searchParams.set("token", result.tokens.accessToken);
      res.redirect(targetUrl.toString());
      return;
    }

    sendSuccess(res, result, HttpStatus.OK);
  };

  public forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.forgotPassword(req.body.email);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public resetPassword = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.resetPassword(req.body);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const authController = new AuthController();
