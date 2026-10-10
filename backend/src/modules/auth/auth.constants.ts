export const AuthConstants = {
  // Token lifetimes
  ACCESS_TOKEN_EXPIRY: "15m",
  REFRESH_TOKEN_EXPIRY_DAYS: 7,

  // OTP Configuration
  OTP_LENGTH: 6,
  OTP_EXPIRY_MINUTES: 15,
  OTP_MAX_ATTEMPTS: 5,
  OTP_RESEND_COOLDOWN_SECONDS: 60,

  // Password Policy
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,

  // Verification Types
  CHALLENGE_TYPE: {
    EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
    PASSWORD_RESET: "PASSWORD_RESET",
    LOGIN: "LOGIN",
  } as const,

  // Account Statuses
  ACCOUNT_STATUS: {
    PENDING_VERIFICATION: "PENDING_VERIFICATION",
    ACTIVE: "ACTIVE",
    SUSPENDED: "SUSPENDED",
  } as const,

  // Default Roles
  DEFAULT_ROLE: "MEMBER",

  // Cookie Settings
  REFRESH_TOKEN_COOKIE_NAME: "campus_refresh_token",
  COOKIE_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;
