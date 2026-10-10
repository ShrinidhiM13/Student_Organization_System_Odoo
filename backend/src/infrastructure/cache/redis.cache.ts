import { ICacheProvider } from "./cache.interface";
import { getRedisClient, isRedisConnected } from "./redis.client";
import { logger } from "../../config/logger";

interface MemoryCacheEntry {
  value: string;
  expiresAt: number | null;
}

export class RedisCacheService implements ICacheProvider {
  private readonly memoryFallback = new Map<string, MemoryCacheEntry>();
  private readonly prefix = "app:cache:";

  private formatKey(key: string): string {
    return key.startsWith(this.prefix) ? key : `${this.prefix}${key}`;
  }

  public isAvailable(): boolean {
    return isRedisConnected();
  }

  public async get<T>(key: string): Promise<T | null> {
    const formattedKey = this.formatKey(key);
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        const raw = await client.get(formattedKey);
        if (!raw) return null;
        return JSON.parse(raw) as T;
      } catch (error) {
        logger.debug("Redis get failed, falling back to memory", { key: formattedKey, error });
      }
    }

    // Memory fallback
    const entry = this.memoryFallback.get(formattedKey);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.memoryFallback.delete(formattedKey);
      return null;
    }

    try {
      return JSON.parse(entry.value) as T;
    } catch {
      return null;
    }
  }

  public async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const formattedKey = this.formatKey(key);
    const serialized = JSON.stringify(value);
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        if (ttlSeconds && ttlSeconds > 0) {
          await client.set(formattedKey, serialized, "EX", ttlSeconds);
        } else {
          await client.set(formattedKey, serialized);
        }
        return;
      } catch (error) {
        logger.debug("Redis set failed, saving to memory fallback", { key: formattedKey, error });
      }
    }

    // Memory fallback
    const expiresAt = ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.memoryFallback.set(formattedKey, { value: serialized, expiresAt });
  }

  public async del(key: string): Promise<void> {
    const formattedKey = this.formatKey(key);
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        await client.del(formattedKey);
      } catch (error) {
        logger.debug("Redis del failed", { key: formattedKey, error });
      }
    }

    this.memoryFallback.delete(formattedKey);
  }

  public async delPrefix(prefix: string): Promise<void> {
    const formattedPrefix = this.formatKey(prefix);
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        const keys = await client.keys(`${formattedPrefix}*`);
        if (keys.length > 0) {
          await client.del(...keys);
        }
      } catch (error) {
        logger.debug("Redis delPrefix failed", { prefix: formattedPrefix, error });
      }
    }

    for (const k of this.memoryFallback.keys()) {
      if (k.startsWith(formattedPrefix)) {
        this.memoryFallback.delete(k);
      }
    }
  }
}

export const cacheService: ICacheProvider = new RedisCacheService();
