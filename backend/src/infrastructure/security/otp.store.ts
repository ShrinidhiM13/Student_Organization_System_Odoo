import crypto from "crypto";
import { getRedisClient, isRedisConnected } from "../cache/redis.client";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

export type OtpType = "EMAIL_VERIFICATION" | "LOGIN" | "PASSWORD_RESET";

interface StoredOtpData {
  otpHash: string;
  email: string;
  type: OtpType;
  createdAt: number;
  expiresAt: number;
}

interface MemoryCooldown {
  expiresAt: number;
}

export class RedisOtpStore {
  private readonly memoryOtpStore = new Map<string, StoredOtpData>();
  private readonly memoryCooldowns = new Map<string, MemoryCooldown>();
  private readonly memoryAttempts = new Map<string, number>();

  private readonly prefix = "app:otp:";
  private readonly defaultTtlSeconds = 900; // 15 minutes
  private readonly cooldownSeconds = 60; // 60s resend cooldown
  private readonly maxAttempts = 5;

  private hashOtp(otp: string): string {
    const secret = env.JWT_SECRET;
    return crypto.createHmac("sha256", secret).update(otp).digest("hex");
  }

  private getOtpKey(type: OtpType, email: string): string {
    return `${this.prefix}${type}:${email.toLowerCase().trim()}`;
  }

  private getCooldownKey(type: OtpType, email: string): string {
    return `${this.prefix}cooldown:${type}:${email.toLowerCase().trim()}`;
  }

  private getAttemptsKey(type: OtpType, email: string): string {
    return `${this.prefix}attempts:${type}:${email.toLowerCase().trim()}`;
  }

  /**
   * Check if a new OTP can be requested (enforcing 60-second cooldown).
   */
  public async checkCooldown(
    type: OtpType,
    email: string
  ): Promise<{ canSend: boolean; remainingSeconds: number }> {
    const key = this.getCooldownKey(type, email);
    const client = getRedisClient();

    if (client && isRedisConnected()) {
      try {
        const ttl = await client.ttl(key);
        if (ttl > 0) {
          return { canSend: false, remainingSeconds: ttl };
        }
      } catch (error) {
        logger.debug("Redis cooldown check failed, using memory", { error });
      }
    }

    const memoryEntry = this.memoryCooldowns.get(key);
    if (memoryEntry && Date.now() < memoryEntry.expiresAt) {
      const remaining = Math.ceil((memoryEntry.expiresAt - Date.now()) / 1000);
      return { canSend: false, remainingSeconds: remaining };
    }

    return { canSend: true, remainingSeconds: 0 };
  }

  /**
   * Securely store an OTP with HMAC-SHA256 encryption and TTL.
   */
  public async storeOtp(
    type: OtpType,
    email: string,
    otp: string,
    ttlSeconds = this.defaultTtlSeconds
  ): Promise<void> {
    const normalizedEmail = email.toLowerCase().trim();
    const otpKey = this.getOtpKey(type, normalizedEmail);
    const cooldownKey = this.getCooldownKey(type, normalizedEmail);
    const attemptsKey = this.getAttemptsKey(type, normalizedEmail);

    const otpHash = this.hashOtp(otp);
    const now = Date.now();
    const data: StoredOtpData = {
      otpHash,
      email: normalizedEmail,
      type,
      createdAt: now,
      expiresAt: now + ttlSeconds * 1000,
    };

    const client = getRedisClient();
    if (client && isRedisConnected()) {
      try {
        await client.set(otpKey, JSON.stringify(data), "EX", ttlSeconds);
        await client.set(cooldownKey, "1", "EX", this.cooldownSeconds);
        await client.del(attemptsKey);
        return;
      } catch (error) {
        logger.debug("Redis storeOtp failed, saving to memory fallback", { error });
      }
    }

    // Memory fallback
    this.memoryOtpStore.set(otpKey, data);
    this.memoryCooldowns.set(cooldownKey, {
      expiresAt: now + this.cooldownSeconds * 1000,
    });
    this.memoryAttempts.delete(attemptsKey);
  }

  /**
   * Verify an OTP against secure Redis store.
   * Decrements remaining attempts and invalidates on success or exceeded failures.
   */
  public async verifyOtp(
    type: OtpType,
    email: string,
    otp: string
  ): Promise<{ valid: boolean; reason?: string }> {
    const normalizedEmail = email.toLowerCase().trim();
    const otpKey = this.getOtpKey(type, normalizedEmail);
    const attemptsKey = this.getAttemptsKey(type, normalizedEmail);

    const client = getRedisClient();
    let stored: StoredOtpData | null = null;
    let attempts = 0;

    if (client && isRedisConnected()) {
      try {
        const raw = await client.get(otpKey);
        if (raw) {
          stored = JSON.parse(raw) as StoredOtpData;
        }
        attempts = parseInt((await client.get(attemptsKey)) || "0", 10);
      } catch (error) {
        logger.debug("Redis verifyOtp read failed, checking memory fallback", { error });
      }
    }

    if (!stored) {
      const memoryEntry = this.memoryOtpStore.get(otpKey);
      if (memoryEntry && Date.now() <= memoryEntry.expiresAt) {
        stored = memoryEntry;
      }
      attempts = this.memoryAttempts.get(attemptsKey) || 0;
    }

    if (!stored) {
      return { valid: false, reason: "No active verification code found or code has expired" };
    }

    if (attempts >= this.maxAttempts) {
      await this.invalidateOtp(type, normalizedEmail);
      return { valid: false, reason: "Maximum verification attempts exceeded. Please request a new code." };
    }

    const computedHash = this.hashOtp(otp);
    const matches = crypto.timingSafeEqual(
      Buffer.from(stored.otpHash, "hex"),
      Buffer.from(computedHash, "hex")
    );

    if (!matches) {
      const newAttempts = attempts + 1;
      if (client && isRedisConnected()) {
        try {
          await client.set(attemptsKey, newAttempts.toString(), "EX", this.defaultTtlSeconds);
        } catch {
          // ignore
        }
      }
      this.memoryAttempts.set(attemptsKey, newAttempts);

      const remaining = this.maxAttempts - newAttempts;
      return {
        valid: false,
        reason: remaining > 0
          ? `Invalid verification code. ${remaining} attempt(s) remaining.`
          : "Maximum verification attempts exceeded. Please request a new code.",
      };
    }

    // Success: invalidate consumed OTP
    await this.invalidateOtp(type, normalizedEmail);
    return { valid: true };
  }

  /**
   * Invalidate OTP and attempts key.
   */
  public async invalidateOtp(type: OtpType, email: string): Promise<void> {
    const normalizedEmail = email.toLowerCase().trim();
    const otpKey = this.getOtpKey(type, normalizedEmail);
    const attemptsKey = this.getAttemptsKey(type, normalizedEmail);

    const client = getRedisClient();
    if (client && isRedisConnected()) {
      try {
        await client.del(otpKey, attemptsKey);
      } catch (error) {
        logger.debug("Redis invalidateOtp failed", { error });
      }
    }

    this.memoryOtpStore.delete(otpKey);
    this.memoryAttempts.delete(attemptsKey);
  }

  /**
   * Generate 6-digit cryptographically secure OTP string.
   */
  public generateOtp(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }
}

export const otpStore = new RedisOtpStore();
