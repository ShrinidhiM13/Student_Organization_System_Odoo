import http from "http";
import app from "./app";
import { env, logger } from "./config";
import {
  checkDatabaseHealth,
  disconnectDatabase,
} from "./infrastructure/database";
import { emailService } from "./infrastructure/email";
import { disconnectRedis } from "./infrastructure/cache";
import { emailQueue } from "./infrastructure/queue";
import { seedInitialRbacAndProfile } from "./infrastructure/database/seed";

const server = http.createServer(app);

let isShuttingDown = false;

const gracefulShutdown = async (signal: string): Promise<void> => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  // Force shutdown after timeout if pending connections hang
  const shutdownTimeout = setTimeout(() => {
    logger.error("Graceful shutdown timed out. Forcing process exit.");
    process.exit(1);
  }, 10000);
  shutdownTimeout.unref();

  try {
    // Stop accepting new HTTP requests
    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      logger.info("HTTP server closed successfully.");
    }

    // Stop background queue workers & disconnect Redis
    await emailQueue.closeAll();
    await disconnectRedis();

    // Disconnect database client
    await disconnectDatabase();

    logger.info("All services shut down gracefully.");
    process.exit(0);
  } catch (error) {
    logger.error("Error during graceful shutdown", { error });
    process.exit(1);
  }
};

const startServer = async (): Promise<void> => {
  try {
    // Diagnostic check on startup
    const dbHealth = await checkDatabaseHealth();
    if (dbHealth.healthy) {
      logger.info(
        `Database connection verified successfully (${dbHealth.latencyMs}ms)`
      );
      // Ensure single-organization baseline RBAC and profile are initialized
      await seedInitialRbacAndProfile();
    } else {
      logger.warn(
        `Database is not immediately available at startup: ${dbHealth.error}. Readiness probe will report 503 until connection is established.`
      );
    }

    // SMTP email diagnostic check on startup
    if (emailService.isConfigured()) {
      await emailService.verifyConnection();
    } else {
      logger.warn(
        "SMTP email is not fully configured. Email OTP delivery will be disabled or logged only."
      );
    }

    server.listen(env.PORT, () => {
      logger.info(
        `===================================================\n` +
          ` Student Organization System Backend\n` +
          ` Environment: ${env.NODE_ENV}\n` +
          ` Port:        ${env.PORT}\n` +
          ` API Prefix:  ${env.API_PREFIX}\n` +
          ` Health:      http://localhost:${env.PORT}${env.API_PREFIX}/health\n` +
          `===================================================`
      );
    });

    // Handle termination signals
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));

    // Global unhandled process exceptions
    process.on("uncaughtException", (error: Error) => {
      logger.error("Uncaught exception detected", {
        message: error.message,
        stack: error.stack,
      });
      gracefulShutdown("uncaughtException");
    });

    process.on("unhandledRejection", (reason: unknown) => {
      logger.error("Unhandled promise rejection detected", {
        reason:
          reason instanceof Error
            ? { message: reason.message, stack: reason.stack }
            : reason,
      });
      gracefulShutdown("unhandledRejection");
    });
  } catch (startupError) {
    logger.error("Failed to start HTTP server", { startupError });
    process.exit(1);
  }
};

startServer();

export { server };
