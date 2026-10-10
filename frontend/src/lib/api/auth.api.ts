import { apiClient } from "./client";
import { User } from "@/types";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthResultPayload {
  user: User;
  tokens: AuthTokens;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password?: string;
}

export const authApi = {
  async loginWithPassword(payload: { email: string; password: string }) {
    return apiClient<AuthResultPayload>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async loginWithOtp(payload: { email: string; otp: string }) {
    return apiClient<AuthResultPayload>("/auth/login-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async sendOtp(payload: { email: string; type?: "LOGIN" | "EMAIL_VERIFICATION" | "PASSWORD_RESET" }) {
    return apiClient<{ message: string }>("/auth/send-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async register(payload: RegisterPayload) {
    return apiClient<{ message: string; email: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async verifyEmail(payload: { email: string; otp: string }) {
    return apiClient<AuthResultPayload>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async resendVerification(email: string) {
    return apiClient<{ message: string }>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async getGoogleAuthUrl() {
    return apiClient<{ authUrl: string }>("/auth/google", {
      method: "GET",
    });
  },

  async getMe() {
    return apiClient<{ user: User }>("/auth/me", {
      method: "GET",
    });
  },

  async logout() {
    return apiClient<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  },
};
