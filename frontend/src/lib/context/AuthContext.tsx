"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, RoleType } from "@/types";
import { authApi, AuthResultPayload } from "@/lib/api/auth.api";

export const resolvePrimaryRole = (roles: string[] = []): RoleType => {
  const upperRoles = roles.map((r) => r.toUpperCase());
  if (upperRoles.includes("ADMIN") || upperRoles.includes("SUPER_ADMIN")) return "ADMIN";
  if (upperRoles.includes("PRESIDENT")) return "PRESIDENT";
  if (upperRoles.includes("TREASURER")) return "TREASURER";
  if (upperRoles.includes("SECRETARY")) return "SECRETARY";
  if (upperRoles.includes("EVENT_MANAGER")) return "EVENT_MANAGER";
  if (upperRoles.includes("VOLUNTEER")) return "VOLUNTEER";
  if (upperRoles.includes("MEMBER")) return "MEMBER";
  return "MEMBER";
};

export interface RoleCredential {
  role: RoleType;
  name: string;
  email: string;
  password: string;
  badge: string;
  description: string;
}

export const ROLE_DEMO_CREDENTIALS: RoleCredential[] = [
  {
    role: "PRESIDENT",
    name: "Aarav Sharma",
    email: "president@skyline.org",
    password: "Skyline@2026",
    badge: "President",
    description: "Executive leadership, approvals and full governance",
  },
  {
    role: "TREASURER",
    name: "Priya Patel",
    email: "treasurer@skyline.org",
    password: "Skyline@2026",
    badge: "Treasurer",
    description: "Financial ledger, expense approvals and OCR receipts",
  },
  {
    role: "EVENT_MANAGER",
    name: "Rohan Verma",
    email: "events@skyline.org",
    password: "Skyline@2026",
    badge: "Event Manager",
    description: "Events, ticketing, ticket check-in and seat rescue",
  },
  {
    role: "VOLUNTEER",
    name: "Ananya Iyer",
    email: "volunteer@skyline.org",
    password: "Skyline@2026",
    badge: "Volunteer",
    description: "Assigned tasks and attendee check-in scanner",
  },
  {
    role: "MEMBER",
    name: "Rahul Deshmukh",
    email: "member@skyline.org",
    password: "Skyline@2026",
    badge: "Student Member",
    description: "Campus clubs, my tickets, memberships and store",
  },
  {
    role: "ADMIN",
    name: "Vikram Malhotra",
    email: "admin@skyline.org",
    password: "Skyline@2026",
    badge: "Administrator",
    description: "System administration and user role management",
  },
];

interface AuthContextType {
  user: User | null;
  currentRole: RoleType;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  quickLoginAsRole: (role: RoleType) => Promise<boolean>;
  logout: () => Promise<void>;
  setSessionFromAuthResult: (authResult: AuthResultPayload) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentRole, setCurrentRole] = useState<RoleType>("MEMBER");
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const setSessionFromAuthResult = useCallback((authResult: AuthResultPayload) => {
    const apiUser = authResult.user;
    const accessToken = authResult.tokens.accessToken;
    const refreshToken = authResult.tokens.refreshToken;

    const primaryRole = resolvePrimaryRole(apiUser.roles);
    setUser(apiUser);
    setCurrentRole(primaryRole);
    setToken(accessToken);

    if (typeof window !== "undefined") {
      localStorage.setItem("skyline_access_token", accessToken);
      if (refreshToken) localStorage.setItem("skyline_refresh_token", refreshToken);
      localStorage.setItem("skyline_current_user", JSON.stringify(apiUser));
      document.cookie = `skyline_token=${accessToken}; path=/; max-age=604800; SameSite=Lax`;
    }
  }, []);

  // Restore session from real backend on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        if (typeof window === "undefined") return;

        const savedToken = localStorage.getItem("skyline_access_token");
        if (savedToken) {
          setToken(savedToken);
          const res = await authApi.getMe();
          if (res.data?.user) {
            const apiUser = res.data.user;
            setUser(apiUser);
            setCurrentRole(resolvePrimaryRole(apiUser.roles));
            localStorage.setItem("skyline_current_user", JSON.stringify(apiUser));
            setLoading(false);
            return;
          }
        }

        // Invalid or missing token: clear state
        setUser(null);
        setToken(null);
        localStorage.removeItem("skyline_access_token");
        localStorage.removeItem("skyline_refresh_token");
        localStorage.removeItem("skyline_current_user");
      } catch {
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(
    async (emailInput: string, passwordInput: string): Promise<{ success: boolean; error?: string }> => {
      const email = emailInput.trim().toLowerCase();
      try {
        const res = await authApi.loginWithPassword({ email, password: passwordInput });

        if (res.data && res.data.user && res.data.tokens) {
          setSessionFromAuthResult(res.data);
          return { success: true };
        }

        return {
          success: false,
          error: res.error || "Invalid email or password",
        };
      } catch (err: any) {
        return {
          success: false,
          error: err?.message || "Authentication request failed",
        };
      }
    },
    [setSessionFromAuthResult]
  );

  const loginWithOtp = useCallback(
    async (emailInput: string, otpInput: string): Promise<{ success: boolean; error?: string }> => {
      const email = emailInput.trim().toLowerCase();
      try {
        const res = await authApi.loginWithOtp({ email, otp: otpInput.trim() });

        if (res.data && res.data.user && res.data.tokens) {
          setSessionFromAuthResult(res.data);
          return { success: true };
        }

        return {
          success: false,
          error: res.error || "Invalid or expired verification code",
        };
      } catch (err: any) {
        return {
          success: false,
          error: err?.message || "Verification request failed",
        };
      }
    },
    [setSessionFromAuthResult]
  );

  const quickLoginAsRole = useCallback(
    async (role: RoleType): Promise<boolean> => {
      const cred = ROLE_DEMO_CREDENTIALS.find((c) => c.role === role);
      if (!cred) return false;
      const res = await login(cred.email, cred.password);
      return res.success;
    },
    [login]
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout().catch(() => {});
    } finally {
      setUser(null);
      setCurrentRole("MEMBER");
      setToken(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("skyline_access_token");
        localStorage.removeItem("skyline_refresh_token");
        localStorage.removeItem("skyline_current_user");
        document.cookie = "skyline_token=; path=/; max-age=0";
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        currentRole,
        isAuthenticated: !!user && !!token,
        token,
        loading,
        login,
        loginWithOtp,
        quickLoginAsRole,
        logout,
        setSessionFromAuthResult,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
