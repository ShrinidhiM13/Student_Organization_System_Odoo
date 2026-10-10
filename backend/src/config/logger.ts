import winston from "winston";

const SENSITIVE_KEYS = new Set([
  "password",
  "password_hash",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "cookie",
  "secret",
  "razorpay_key_secret",
  "creditcard",
  "cvv",
  "otp",
]);

const maskObjectInPlace = (target: unknown): void => {
  if (!target || typeof target !== "object") return;

  if (Array.isArray(target)) {
    for (const item of target) {
      if (item && typeof item === "object") {
        maskObjectInPlace(item);
      }
    }
    return;
  }

  const obj = target as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      obj[key] = "[REDACTED]";
    } else if (obj[key] && typeof obj[key] === "object") {
      maskObjectInPlace(obj[key]);
    }
  }
};

const redactSensitiveInfo = winston.format((info) => {
  maskObjectInPlace(info);
  return info;
});

const logLevel =
  process.env.LOG_LEVEL ||
  (process.env.NODE_ENV === "production" ? "info" : "debug");

export const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    redactSensitiveInfo(),
    winston.format.errors({ stack: true }),
    process.env.NODE_ENV === "production"
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(
            ({ level, message, timestamp, requestId, ...meta }) => {
              const reqIdStr = requestId ? ` [${requestId}]` : "";
              const metaKeys = Object.keys(meta).filter(
                (k) => k !== "timestamp" && k !== "level" && k !== "message"
              );
              const metaStr =
                metaKeys.length > 0
                  ? ` ${JSON.stringify(
                      metaKeys.reduce((acc, k) => {
                        acc[k] = meta[k];
                        return acc;
                      }, {} as Record<string, unknown>)
                    )}`
                  : "";
              return `[${timestamp}] ${level}${reqIdStr}: ${message}${metaStr}`;
            }
          )
        )
  ),
  transports: [
    new winston.transports.Console({
      silent: process.env.NODE_ENV === "test" && !process.env.DEBUG_TESTS,
    }),
  ],
});
