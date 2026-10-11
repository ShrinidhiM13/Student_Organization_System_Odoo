import crypto from 'crypto';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { BadRequestError } from '../errors/AppError';

export type OtpSessionType = 'SIGNUP' | 'PASSWORD_RESET';

interface EncryptedPayload {
  ciphertext: string;
  iv: string;
  tag: string;
}

interface StoredOtpSession {
  email: string;
  type: OtpSessionType;
  encrypted: EncryptedPayload;
  attempts: number;
  maxAttempts: number;
  createdAt: number;
  expiresAt: number;
}

export class OtpService {
  private static readonly TTL_SECONDS = 300; // 5 minutes
  private static readonly MAX_ATTEMPTS = 3;

  /**
   * Derive a 32-byte AES key deterministically from JWT_SECRET
   */
  private static getEncryptionKey(): Buffer {
    return crypto.createHash('sha256').update(env.JWT_SECRET || 'skyline_fallback_secret_32_bytes!').digest();
  }

  /**
   * Encrypt plaintext OTP using authenticated AES-256-GCM
   */
  private static encrypt(text: string): EncryptedPayload {
    const key = this.getEncryptionKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    let ciphertext = cipher.update(text, 'utf8', 'hex');
    ciphertext += cipher.final('hex');
    const tag = cipher.getAuthTag().toString('hex');

    return {
      ciphertext,
      iv: iv.toString('hex'),
      tag,
    };
  }

  /**
   * Decrypt AES-256-GCM ciphertext back to plaintext
   */
  private static decrypt(payload: EncryptedPayload): string {
    const key = this.getEncryptionKey();
    const iv = Buffer.from(payload.iv, 'hex');
    const tag = Buffer.from(payload.tag, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(payload.ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  /**
   * Generate random 6-digit numeric OTP code
   */
  public static generateCode(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  /**
   * Create an encrypted OTP session in Redis with 5-minute TTL
   */
  public async createOtpSession(
    email: string,
    type: OtpSessionType
  ): Promise<{ otp: string; sessionId: string; expiresAt: Date }> {
    const normalizedEmail = email.toLowerCase().trim();

    // Invalidate any existing session for this email & type
    await this.invalidatePreviousForEmail(normalizedEmail, type);

    const otp = OtpService.generateCode();
    const sessionId = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    const expiresAtMs = now + OtpService.TTL_SECONDS * 1000;

    const sessionData: StoredOtpSession = {
      email: normalizedEmail,
      type,
      encrypted: OtpService.encrypt(otp),
      attempts: 0,
      maxAttempts: OtpService.MAX_ATTEMPTS,
      createdAt: now,
      expiresAt: expiresAtMs,
    };

    const sessionKey = `app:otp:session:${sessionId}`;
    const emailIndexKey = `app:otp:email:${normalizedEmail}:${type}`;

    // Store encrypted OTP session in Redis with 5-minute TTL
    await redis.set(sessionKey, JSON.stringify(sessionData), 'EX', OtpService.TTL_SECONDS);
    await redis.set(emailIndexKey, sessionId, 'EX', OtpService.TTL_SECONDS);

    return {
      otp,
      sessionId,
      expiresAt: new Date(expiresAtMs),
    };
  }

  /**
   * Verify an encrypted OTP against Redis session with 3 attempts maximum
   */
  public async verifyOtpSession(options: {
    sessionId?: string;
    email: string;
    code: string;
    type: OtpSessionType;
  }): Promise<{ verified: true; email: string }> {
    const normalizedEmail = options.email.toLowerCase().trim();
    const code = options.code.trim();

    // 1. Resolve Session ID
    let resolvedSessionId = options.sessionId?.trim();
    if (!resolvedSessionId) {
      const emailIndexKey = `app:otp:email:${normalizedEmail}:${options.type}`;
      resolvedSessionId = (await redis.get(emailIndexKey)) || undefined;
    }

    if (!resolvedSessionId) {
      throw new BadRequestError('Verification code expired or not found. Please request a new code.');
    }

    const sessionKey = `app:otp:session:${resolvedSessionId}`;
    const rawSession = await redis.get(sessionKey);

    if (!rawSession) {
      throw new BadRequestError('Verification code expired or already consumed. Please request a new code.');
    }

    let session: StoredOtpSession;
    try {
      session = JSON.parse(rawSession);
    } catch {
      await this.invalidateSession(resolvedSessionId, normalizedEmail, options.type);
      throw new BadRequestError('Corrupted verification session. Please request a new code.');
    }

    // 2. Validate email and type bounds
    if (session.email !== normalizedEmail || session.type !== options.type) {
      throw new BadRequestError('Verification session does not match provided credentials.');
    }

    // 3. Check expiration (5 minutes)
    if (Date.now() > session.expiresAt) {
      await this.invalidateSession(resolvedSessionId, normalizedEmail, options.type);
      throw new BadRequestError('Verification code has expired (5-minute window exceeded). Please request a new code.');
    }

    // 4. Check maximum attempts (3 max)
    if (session.attempts >= OtpService.MAX_ATTEMPTS) {
      await this.invalidateSession(resolvedSessionId, normalizedEmail, options.type);
      throw new BadRequestError('Maximum verification attempts exceeded (3/3). Please request a new code.');
    }

    // 5. Decrypt stored OTP and perform timing-safe comparison
    let isMatch = false;
    try {
      const decryptedOtp = OtpService.decrypt(session.encrypted);
      const codeBuffer = Buffer.from(code);
      const targetBuffer = Buffer.from(decryptedOtp);

      if (codeBuffer.length === targetBuffer.length) {
        isMatch = crypto.timingSafeEqual(codeBuffer, targetBuffer);
      }
    } catch (err) {
      console.error('[OTP Decryption Error]:', err);
      isMatch = false;
    }

    // 6. Handle failure vs success
    if (!isMatch) {
      session.attempts += 1;

      if (session.attempts >= OtpService.MAX_ATTEMPTS) {
        await this.invalidateSession(resolvedSessionId, normalizedEmail, options.type);
        throw new BadRequestError('Invalid verification code. Maximum attempts exceeded (3/3). Please request a new code.');
      }

      // Save updated attempts with remaining TTL
      const remainingSeconds = Math.max(1, Math.floor((session.expiresAt - Date.now()) / 1000));
      await redis.set(sessionKey, JSON.stringify(session), 'EX', remainingSeconds);

      const remainingAttempts = OtpService.MAX_ATTEMPTS - session.attempts;
      throw new BadRequestError(`Invalid verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`);
    }

    // 7. Successful verification: Invalidate immediately to prevent replay
    await this.invalidateSession(resolvedSessionId, normalizedEmail, options.type);

    return {
      verified: true,
      email: normalizedEmail,
    };
  }

  /**
   * Invalidate previous session for email before issuing a new one
   */
  private async invalidatePreviousForEmail(email: string, type: OtpSessionType): Promise<void> {
    const emailIndexKey = `app:otp:email:${email}:${type}`;
    const previousSessionId = await redis.get(emailIndexKey);
    if (previousSessionId) {
      await redis.del(`app:otp:session:${previousSessionId}`);
      await redis.del(emailIndexKey);
    }
  }

  /**
   * Invalidate session from Redis completely
   */
  public async invalidateSession(sessionId?: string, email?: string, type?: OtpSessionType): Promise<void> {
    const keysToDelete: string[] = [];
    if (sessionId) {
      keysToDelete.push(`app:otp:session:${sessionId}`);
    }
    if (email && type) {
      keysToDelete.push(`app:otp:email:${email.toLowerCase().trim()}:${type}`);
    }
    if (keysToDelete.length > 0) {
      await redis.del(...keysToDelete);
    }
  }
}

export const otpService = new OtpService();
