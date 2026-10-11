import { redis } from '../../config/redis';

export class CacheService {
  /**
   * Retrieve cached data by key
   */
  public async get<T>(key: string): Promise<T | null> {
    try {
      const data = await redis.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (err: any) {
      console.warn(`[Cache Warning] Failed to read key "${key}":`, err.message);
      return null;
    }
  }

  /**
   * Set cached data with a time-to-live in seconds
   */
  public async set(key: string, value: any, ttlSeconds = 300): Promise<void> {
    try {
      const payload = JSON.stringify(value);
      await redis.set(key, payload, 'EX', ttlSeconds);
    } catch (err: any) {
      console.warn(`[Cache Warning] Failed to set key "${key}":`, err.message);
    }
  }

  /**
   * Delete one or more keys, or keys matching prefix/patterns
   */
  public async del(keysOrPrefix: string | string[]): Promise<void> {
    try {
      if (Array.isArray(keysOrPrefix)) {
        if (keysOrPrefix.length > 0) {
          await redis.del(...keysOrPrefix);
        }
        return;
      }

      // If pattern contains wildcard, use SCAN instead of KEYS (for Redis ACL security)
      if (keysOrPrefix.includes('*')) {
        try {
          let cursor = '0';
          const matchedKeys: string[] = [];
          do {
            const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', keysOrPrefix, 'COUNT', 100);
            cursor = nextCursor;
            if (keys && keys.length > 0) {
              matchedKeys.push(...keys);
            }
          } while (cursor !== '0');

          if (matchedKeys.length > 0) {
            await redis.del(...matchedKeys);
          }
        } catch {
          // Fallback if SCAN is restricted
          await redis.del(keysOrPrefix.replace(/\*/g, ''));
        }
      } else {
        await redis.del(keysOrPrefix);
      }
    } catch (err: any) {
      console.warn(`[Cache Warning] Failed to delete cache for "${keysOrPrefix}":`, err.message);
    }
  }

  /**
   * Cache-aside pattern: Fetch from cache, or execute supplier function, cache result, and return
   */
  public async remember<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null && cached !== undefined) {
      return cached;
    }

    const freshData = await fetcher();
    if (freshData !== null && freshData !== undefined) {
      await this.set(key, freshData, ttlSeconds);
    }
    return freshData;
  }
}

export const cacheService = new CacheService();
