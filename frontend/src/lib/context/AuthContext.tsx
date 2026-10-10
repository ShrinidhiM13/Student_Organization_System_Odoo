"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, RoleType } from "@/types";
import { MOCK_MEMBERS } from "@/lib/mocks/members.mock";

export const resolvePrimaryRole = (roles: string[] = []): RoleType => {
  if (roles.includes("ADMIN") || roles.includes("SUPER_ADMIN")) return "ADMIN";
  if (roles.includes("PRESIDENT")) return "PRESIDENT";
  if (roles.includes("TREASURER")) return "TREASURER";
  if (roles.includes("EVENT_MANAGER")) return "EVENT_MANAGER";
  if (roles.includes("VOLUNTEER")) return "VOLUNTEER";
  if (roles.includes("MEMBER")) return "MEMBER";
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
    badge: "👑 President",
    description: "Executive leadership, approvals & full governance",
  },
  {
    role: "TREASURER",
    name: "Priya Patel",
    email: "treasurer@skyline.org",
    password: "Skyline@2026",
    badge: "💰 Treasurer",
    description: "Financial ledger, expense approvals & OCR receipts",
  },
  {
    role: "EVENT_MANAGER",
    name: "Rohan Verma",
    email: "events@skyline.org",
    password: "Skyline@2026",
    badge: "🎟️ Event Manager",
    description: "Events, ticketing, ticket check-in & seat rescue",
  },
  {
    role: "VOLUNTEER",
    name: "Ananya Iyer",
    email: "volunteer@skyline.org",
    password: "Skyline@2026",
    badge: "🤝 Volunteer",
    description: "Assigned tasks & attendee check-in scanner",
  },
  {
    role: "MEMBER",
    name: "Rahul Deshmukh",
    email: "member@skyline.org",
    password: "Skyline@2026",
    badge: "🎓 Student Member",
    description: "Campus clubs, my tickets, memberships & store",
  },
  {
    role: "ADMIN",
    name: "Vikram Malhotra",
    email: "admin@skyline.org",
    password: "Skyline@2026",
    badge: "🛡️ Administrator",
    description: "System administration & user role management",
  },
];

interface AuthContextType {
  user: User | null;
  currentRole: RoleType;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  quickLoginAsRole: (role: RoleType) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial default: Aarav Sharma (President)
  const [user, setUser] = useState<User | null>(MOCK_MEMBERS[0]);
  const [currentRole, setCurrentRole] = useState<RoleType>("PRESIDENT");
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Restore authenticated session on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        if (typeof window === "undefined") return;

        const savedToken = localStorage.getItem("skyline_access_token");
        const savedUser = localStorage.getItem("skyline_demo_user");

        if (savedToken) {
          setToken(savedToken);
          // Verify with backend /api/v1/auth/me
          try {
            const res = await fetch("/api/v1/auth/me", {
              headers: { Authorization: `Bearer ${savedToken}` },
            });
            if (res.ok) {
              const data = await res.json();
              if (data?.data?.user) {
                const apiUser = data.data.user;
                const matchedMock = MOCK_MEMBERS.find((m) => m.email.toLowerCase() === apiUser.email.toLowerCase());
                const combinedUser: User = {
                  id: apiUser.id,
                  name: apiUser.name,
                  email: apiUser.email,
                  status: apiUser.status,
                  roles: apiUser.roles,
                  avatarUrl: matchedMock?.avatarUrl,
                  membershipId: matchedMock?.membershipId || "SSA-2026-MEMB",
                  membershipStatus: "ACTIVE",
                  studentId: matchedMock?.studentId,
                  phone: matchedMock?.phone,
                };
                setUser(combinedUser);
                setCurrentRole(resolvePrimaryRole(apiUser.roles));
                localStorage.setItem("skyline_demo_user", JSON.stringify(combinedUser));
                setLoading(false);
                return;
              }
            }
          } catch {
            // Backend call failed, fallback to saved localStorage user
          }
        }

        if (savedUser) {
          try {
            const parsed = JSON.parse(savedUser);
            setUser(parsed);
            setCurrentRole(resolvePrimaryRole(parsed.roles));
          } catch {
            // ignore JSON error
          }
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (emailInput: string, passwordInput: string = "Skyline@2026"): Promise<boolean> => {
    const email = emailInput.trim().toLowerCase();
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: passwordInput }),
      });

      if (res.ok) {
        const payload = await res.json();
        const apiUser = payload?.data?.user;
        const accessToken = payload?.data?.tokens?.accessToken;
        const refreshToken = payload?.data?.tokens?.refreshToken;

        if (apiUser && accessToken) {
          const matchedMock = MOCK_MEMBERS.find((m) => m.email.toLowerCase() === email);
          const combinedUser: User = {
            id: apiUser.id,
            name: apiUser.name,
            email: apiUser.email,
            status: apiUser.status,
            roles: apiUser.roles,
            avatarUrl: matchedMock?.avatarUrl,
            membershipId: matchedMock?.membershipId || "SSA-2026-ACTIVE",
            membershipStatus: "ACTIVE",
            studentId: matchedMock?.studentId,
            phone: matchedMock?.phone,
          };

          const primaryRole = resolvePrimaryRole(apiUser.roles);
          setUser(combinedUser);
          setCurrentRole(primaryRole);
          setToken(accessToken);

          if (typeof window !== "undefined") {
            localStorage.setItem("skyline_access_token", accessToken);
            if (refreshToken) localStorage.setItem("skyline_refresh_token", refreshToken);
            localStorage.setItem("skyline_demo_user", JSON.stringify(combinedUser));
            localStorage.setItem("skyline_demo_role", primaryRole);
            document.cookie = `skyline_token=${accessToken}; path=/; max-age=604800; SameSite=Lax`;
          }
          return true;
        }
      }
    } catch {
      // Backend request error
    }

    // Fallback: match against seeded mock Indian accounts
    const matched = MOCK_MEMBERS.find((m) => m.email.toLowerCase() === email);
    if (matched) {
      const primaryRole = resolvePrimaryRole(matched.roles);
      setUser(matched);
      setCurrentRole(primaryRole);
      if (typeof window !== "undefined") {
        localStorage.setItem("skyline_demo_user", JSON.stringify(matched));
        localStorage.setItem("skyline_demo_role", primaryRole);
      }
      return true;
    }

    return false;
  }, []);

  const quickLoginAsRole = useCallback(async (role: RoleType): Promise<boolean> => {
    const cred = ROLE_DEMO_CREDENTIALS.find((c) => c.role === role);
    if (!cred) return false;
    return await login(cred.email, cred.password);
  }, [login]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      const savedToken = localStorage.getItem("skyline_access_token");
      if (savedToken) {
        await fetch("/api/v1/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${savedToken}`,
          },
        }).catch(() => {});
      }
    } finally {
      setUser(null);
      setCurrentRole("MEMBER");
      setToken(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("skyline_access_token");
        localStorage.removeItem("skyline_refresh_token");
        localStorage.removeItem("skyline_demo_user");
        localStorage.removeItem("skyline_demo_role");
        document.cookie = "skyline_token=; path=/; max-age=0";
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        currentRole,
        isAuthenticated: !!user,
        token,
        loading,
        login,
        quickLoginAsRole,
        logout,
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
