import { apiClient } from "./client";
import { User } from "@/types";

export interface LoginPayload {
  email: string;
  password?: string;
  otp?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password?: string;
}

export const authApi = {
  async loginWithPassword(payload: { email: string; password: string }) {
    return apiClient<{ user: User; accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async loginWithOtp(payload: { email: string; otp: string }) {
    return apiClient<{ user: User; accessToken: string }>("/auth/login-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async sendOtp(payload: { email: string; purpose?: string }) {
    return apiClient<{ success: boolean; message: string }>("/auth/send-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async register(payload: RegisterPayload) {
    return apiClient<{ user: User; message: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async verifyEmail(payload: { email: string; otp: string }) {
    return apiClient<{ user: User; accessToken: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getMe() {
    return apiClient<{ user: User }>("/auth/me", {
      method: "GET",
    });
  },

  async logout() {
    return apiClient<{ success: boolean }>("/auth/logout", {
      method: "POST",
    });
  },
};
