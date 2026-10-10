import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

// Load .env file
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const envSchema = z.object({
  // Core
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z
    .string()
    .optional()
    .default("5000")
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1).max(65535)),
  API_PREFIX: z
    .string()
    .default("/api/v1")
    .transform((val) => (val.startsWith("/") ? val : `/${val}`)),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "debug"])
    .default("info"),

  // Frontend & Security
  FRONTEND_URL: z
    .string()
    .default(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000,http://localhost:5173"),
  TRUST_PROXY: z
    .string()
    .optional()
    .default("false")
    .transform((val) => val === "true" || val === "1"),
  RATE_LIMIT_WINDOW_MS: z
    .string()
    .optional()
    .default("900000")
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),
  RATE_LIMIT_MAX: z
    .string()
    .optional()
    .default("100")
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),

  // Database
  DATABASE_URL: z.string().min(1, { message: "DATABASE_URL is required" }),

  // Authentication & JWT (read from environment, with test fallback)
  JWT_SECRET: z
    .string()
    .default(
      () =>
        process.env.NEXTAUTH_SECRET ||
        (process.env.NODE_ENV === "test"
          ? "test_jwt_secret_key_minimum_32_characters_for_testing"
          : "")
    ),
  JWT_ACCESS_TOKEN_TTL: z.string().default("15m"),
  JWT_REFRESH_TOKEN_TTL: z.string().default("7d"),

  // Google OAuth 2.0 / OIDC
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z
    .string()
    .default("http://localhost:5000/api/v1/auth/google/callback"),

  // SMTP Email
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 465)),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((val) => {
      if (val !== undefined && val !== "") {
        return val === "true" || val === "1";
      }
      return (process.env.SMTP_PORT || "465") === "465";
    }),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_PASSWORD: z
    .string()
    .optional()
    .default(() => process.env.SMTP_PASS || process.env.SMTP_PASSWORD || ""),
  SMTP_FROM: z
    .string()
    .default("Skyline Student Org <noreply@campushub.edu>"),

  // Redis & Infrastructure
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z
    .string()
    .optional()
    .default(() => process.env.REDIS_HOST || "127.0.0.1"),
  REDIS_PORT: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (!val) return 6379;
      return typeof val === "number" ? val : parseInt(val, 10);
    }),
  REDIS_APP_USER: z
    .string()
    .optional()
    .default(() => process.env.REDIS_APP_USER || ""),
  REDIS_APP_PASSWORD: z
    .string()
    .optional()
    .default(() => process.env.REDIS_APP_PASSWORD || ""),

  // Optional External Integrations
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  DEEPSEEK_API_KEY: z.string().optional(),

  // Cloudinary Storage
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
});

export type RawEnv = z.infer<typeof envSchema>;

export interface AppConfig extends RawEnv {
  allowedOriginsArray: string[];
  isProduction: boolean;
  isDevelopment: boolean;
  isTest: boolean;
}

export const parseEnv = (source: Record<string, unknown> = process.env): AppConfig => {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const errorDetails = result.error.errors
      .map((err) => `  - ${err.path.join(".")}: ${err.message}`)
      .join("\n");
    throw new Error(
      `[FATAL] Configuration validation error:\n${errorDetails}\nPlease check your .env configuration.`
    );
  }

  const data = result.data;
  const origins = data.ALLOWED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (data.FRONTEND_URL && !origins.includes(data.FRONTEND_URL)) {
    origins.push(data.FRONTEND_URL);
  }

  return {
    ...data,
    allowedOriginsArray: origins,
    isProduction: data.NODE_ENV === "production",
    isDevelopment: data.NODE_ENV === "development",
    isTest: data.NODE_ENV === "test",
  };
};

export const env: AppConfig = parseEnv();
