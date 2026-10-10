import express, { Application, Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { corsOptions } from "./config/cors";
import { requestIdMiddleware } from "./shared/middleware/request-id.middleware";
import { httpLoggerMiddleware } from "./shared/middleware/http-logger.middleware";
import { defaultRateLimiter } from "./shared/middleware/rate-limiter.middleware";
import { notFoundMiddleware } from "./shared/middleware/not-found.middleware";
import { errorHandlerMiddleware } from "./shared/middleware/error-handler.middleware";
import apiRouter from "./routes";

export const createApp = (): Application => {
  const app: Application = express();

  if (env.TRUST_PROXY) {
    app.set("trust proxy", 1);
  }

  // Security headers
  app.use(helmet());

  // CORS
  app.use(cors(corsOptions));

  // Request ID
  app.use(requestIdMiddleware);

  // Structured HTTP request logging
  app.use(httpLoggerMiddleware);

  // Body and cookie parsing
  app.use(
    express.json({
      limit: "10mb",
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app.use(cookieParser());

  // Root endpoint
  app.get("/", (_req: Request, res: Response) => {
    res.json({
      name: "Student Organization System API",
      status: "operational",
      version: "1.0.0",
      documentation: `${env.API_PREFIX}/health`,
    });
  });

  // Rate limiting applied to API routes
  app.use(env.API_PREFIX, defaultRateLimiter);

  // Mount API routes
  app.use(env.API_PREFIX, apiRouter);

  // 404 handler
  app.use(notFoundMiddleware);

  // Centralized error handler
  app.use(errorHandlerMiddleware);

  return app;
};

export const app = createApp();
export default app;
