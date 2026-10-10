"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, RoleType } from "@/types";
import { MOCK_MEMBERS } from "@/lib/mocks/members.mock";

interface AuthContextType {
  user: User | null;
  currentRole: RoleType;
  isAuthenticated: boolean;
  switchRole: (role: RoleType) => void;
  login: (email: string, role?: RoleType) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default demo user: President Marcus Thorne
  const [user, setUser] = useState<User | null>(MOCK_MEMBERS[0]);
  const [currentRole, setCurrentRole] = useState<RoleType>("PRESIDENT");

  useEffect(() => {
    // Check localStorage if previous session exists
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("skyline_demo_user");
      const savedRole = localStorage.getItem("skyline_demo_role") as RoleType | null;
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          // ignore error
        }
      }
      if (savedRole) {
        setCurrentRole(savedRole);
      }
    }
  }, []);

  const switchRole = (newRole: RoleType) => {
    setCurrentRole(newRole);
    if (typeof window !== "undefined") {
      localStorage.setItem("skyline_demo_role", newRole);
    }

    // Pick corresponding sample user
    if (newRole === "PRESIDENT") setUser(MOCK_MEMBERS[0]);
    else if (newRole === "ADMIN") setUser(MOCK_MEMBERS[1]);
    else if (newRole === "TREASURER") setUser(MOCK_MEMBERS[2]);
    else if (newRole === "EVENT_MANAGER") setUser(MOCK_MEMBERS[3]);
    else if (newRole === "VOLUNTEER") setUser(MOCK_MEMBERS[4]);
    else if (newRole === "MEMBER") setUser(MOCK_MEMBERS[5]);
    else if (newRole === "GUEST") setUser(null);
  };

  const login = (email: string, role: RoleType = "MEMBER") => {
    const matched = MOCK_MEMBERS.find((m) => m.email.toLowerCase() === email.toLowerCase());
    const targetUser: User = matched || {
      id: `usr-${Date.now()}`,
      name: email.split("@")[0].replace(".", " "),
      email,
      status: "ACTIVE",
      roles: [role],
      membershipStatus: "ACTIVE",
      membershipId: `SKY-2026-${Math.floor(100 + Math.random() * 900)}`,
    };

    setUser(targetUser);
    setCurrentRole(role);
    if (typeof window !== "undefined") {
      localStorage.setItem("skyline_demo_user", JSON.stringify(targetUser));
      localStorage.setItem("skyline_demo_role", role);
      localStorage.setItem("skyline_access_token", "demo_jwt_token_sample");
    }
  };

  const logout = () => {
    setUser(null);
    setCurrentRole("GUEST");
    if (typeof window !== "undefined") {
      localStorage.removeItem("skyline_demo_user");
      localStorage.removeItem("skyline_demo_role");
      localStorage.removeItem("skyline_access_token");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        currentRole,
        isAuthenticated: !!user && currentRole !== "GUEST",
        switchRole,
        login,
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
