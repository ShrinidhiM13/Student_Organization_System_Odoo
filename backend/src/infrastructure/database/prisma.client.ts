import { PrismaClient } from "@prisma/client";
import { logger } from "../../config/logger";
import { env } from "../../config/env";

declare global {
  // eslint-disable-next-line no-var
  var __prismaInstance: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__prismaInstance ||
  new PrismaClient({
    log:
      env.isDevelopment
        ? [
            { emit: "event", level: "warn" },
            { emit: "event", level: "error" },
          ]
        : [{ emit: "event", level: "error" }],
  });

if (env.isDevelopment) {
  global.__prismaInstance = prisma;
}

export interface DatabaseHealthStatus {
  healthy: boolean;
  latencyMs?: number;
  error?: string;
}

export const checkDatabaseHealth = async (): Promise<DatabaseHealthStatus> => {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - start;
    return {
      healthy: true,
      latencyMs,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database connection failure";
    logger.error("Database health check failed", { error: message });
    return {
      healthy: false,
      error: env.isProduction ? "Database connection unavailable" : message,
    };
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect();
    logger.info("Database connection closed gracefully");
  } catch (error) {
    logger.error("Error disconnecting from database", { error });
  }
};
