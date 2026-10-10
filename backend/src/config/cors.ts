import { CorsOptions } from "cors";
import { env } from "./env";

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. mobile apps, curl, server-to-server) with no origin
    if (!origin) {
      return callback(null, true);
    }

    if (env.isDevelopment || env.allowedOriginsArray.includes("*")) {
      return callback(null, true);
    }

    if (env.allowedOriginsArray.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS origin '${origin}' is not allowed by policy`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Request-Id",
    "X-Requested-With",
    "Accept",
  ],
  exposedHeaders: ["X-Request-Id"],
  maxAge: 86400, // 24 hours
};
