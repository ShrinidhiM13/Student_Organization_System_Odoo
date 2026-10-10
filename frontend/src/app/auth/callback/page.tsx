"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { authApi } from "@/lib/api/auth.api";
import { RefreshCw, AlertCircle } from "lucide-react";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSessionFromAuthResult } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setError("No authentication token was received from the identity provider.");
      return;
    }

    // Save token and fetch user identity
    localStorage.setItem("skyline_access_token", token);
    document.cookie = `skyline_token=${token}; path=/; max-age=604800; SameSite=Lax`;

    authApi
      .getMe()
      .then((res) => {
        if (res.data?.user) {
          setSessionFromAuthResult({
            user: res.data.user,
            tokens: {
              accessToken: token,
              refreshToken: "",
              expiresIn: "15m",
            },
          });
          router.replace("/app");
        } else {
          setError(res.error || "Failed to retrieve user profile after authentication.");
        }
      })
      .catch((err) => {
        setError(err.message || "An unexpected error occurred during session initialization.");
      });
  }, [searchParams, router, setSessionFromAuthResult]);

  return (
    <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-xl p-8 text-center space-y-4">
        {error ? (
          <>
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Authentication Failed</h3>
            <p className="text-xs text-slate-500">{error}</p>
            <button
              onClick={() => router.push("/login")}
              className="w-full py-2.5 rounded-xl bg-[#0879E8] text-white font-bold text-xs shadow-md mt-2"
            >
              Return to Login
            </button>
          </>
        ) : (
          <>
            <RefreshCw className="w-8 h-8 animate-spin text-[#0879E8] mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Finalizing Sign In</h3>
            <p className="text-xs text-slate-500">
              Verifying your credentials and establishing a secure session...
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-xl p-8 text-center space-y-4">
            <RefreshCw className="w-8 h-8 animate-spin text-[#0879E8] mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Loading Session</h3>
            <p className="text-xs text-slate-500">Connecting to authentication provider...</p>
          </div>
        </div>
      }
    >
      <AuthCallbackContent />
    </React.Suspense>
  );
}
