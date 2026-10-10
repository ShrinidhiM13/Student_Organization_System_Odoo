import crypto from "crypto";
import { getRedisClient, isRedisConnected } from "../cache/redis.client";
import { logger } from "../../config/logger";

export class TokenBlocklist {
  private readonly memoryRevoked = new Set<string>();
  private readonly prefix = "app:token:revoked:";
  private readonly defaultTtlSeconds = 900; // 15 mins (access token TTL)

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  public async revokeToken(token: string, ttlSeconds = this.defaultTtlSeconds): Promise<void> {
    const hash = this.hashToken(token);
    const key = `${this.prefix}${hash}`;
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        await client.set(key, "1", "EX", ttlSeconds);
        return;
      } catch (error) {
        logger.debug("Redis revokeToken failed, using memory fallback", { error });
      }
    }

    this.memoryRevoked.add(hash);
  }

  public async isTokenRevoked(token: string): Promise<boolean> {
    const hash = this.hashToken(token);
    const key = `${this.prefix}${hash}`;
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        const val = await client.get(key);
        if (val === "1") return true;
      } catch (error) {
        logger.debug("Redis isTokenRevoked failed, checking memory fallback", { error });
      }
    }

    return this.memoryRevoked.has(hash);
  }
}

export const tokenBlocklist = new TokenBlocklist();
