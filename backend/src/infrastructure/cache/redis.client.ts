import Redis, { RedisOptions } from "ioredis";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

let clientInstance: Redis | null = null;
let isConnected = false;

export const createRedisClient = (): Redis | null => {
  // In test mode, do not connect to external network Redis
  if (env.isTest) {
    return null;
  }

  if (clientInstance) {
    return clientInstance;
  }

  const host = env.REDIS_HOST || "127.0.0.1";
  const port = env.REDIS_PORT || 6379;
  const username = env.REDIS_APP_USER || undefined;
  const password = env.REDIS_APP_PASSWORD || undefined;

  const redisOptions: RedisOptions = {
    host,
    port,
    username,
    password,
    enableReadyCheck: false, // Required for Redis ACL users without 'info' permission
    maxRetriesPerRequest: 2,
    connectTimeout: 5000,
    retryStrategy(times) {
      if (times > 5) {
        logger.warn("Redis connection retry limit reached. Continuing offline.");
        return null;
      }
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  };

  try {
    const client = new Redis(redisOptions);

    client.on("connect", () => {
      isConnected = true;
      logger.info(`Redis connected successfully to ${host}:${port}`);
    });

    client.on("error", (err: Error) => {
      isConnected = false;
      logger.warn(`Redis connection error: ${err.message}`);
    });

    client.on("close", () => {
      isConnected = false;
    });

    // Attempt non-blocking initial connection
    client.connect().catch((err: Error) => {
      logger.warn(`Initial Redis connection attempt failed: ${err.message}. System will use memory fallback.`);
    });

    clientInstance = client;
    return client;
  } catch (error) {
    logger.error("Failed to initialize Redis client", { error });
    return null;
  }
};

export const getRedisClient = (): Redis | null => {
  if (!clientInstance && !env.isTest) {
    return createRedisClient();
  }
  return clientInstance;
};

export const isRedisConnected = (): boolean => {
  return isConnected && clientInstance !== null;
};

export const disconnectRedis = async (): Promise<void> => {
  if (clientInstance) {
    try {
      await clientInstance.quit();
    } catch {
      clientInstance.disconnect();
    } finally {
      clientInstance = null;
      isConnected = false;
    }
  }
};
