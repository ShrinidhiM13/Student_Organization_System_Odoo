import { Request, Response, NextFunction } from 'express';
import { redis } from '../../config/redis';

// In-memory fallback if Redis is unavailable
let rateLimitingEnabled = true;

/**
 * Check if global rate limiting is active.
 * Checks Redis first, falling back to process memory.
 */
export const isRateLimitingEnabled = async (): Promise<boolean> => {
  try {
    const val = await redis.get('config:rate_limiting_enabled');
    if (val !== null) {
      return val === 'true' || val === '1';
    }
  } catch (err) {
    // Redis unavailable; use local flag
  }
  return rateLimitingEnabled;
};

/**
 * Toggle or set rate limiting active state.
 */
export const setRateLimitingEnabled = async (enabled: boolean): Promise<boolean> => {
  rateLimitingEnabled = enabled;
  try {
    await redis.set('config:rate_limiting_enabled', enabled ? 'true' : 'false');
  } catch (err) {
    // Fall back to memory flag
  }
  return rateLimitingEnabled;
};

/**
 * IP-based Redis Rate Limiter utilizing permitted basic commands (INCR & PEXPIRE)
 * to comply with restricted Redis ACLs (avoiding SCRIPT LOAD / EVAL).
 */
export const createRedisRateLimiter = (
  prefix: string,
  maxRequests: number,
  windowMs: number,
  message: string
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Dynamic President bypass check
      const enabled = await isRateLimitingEnabled();
      if (!enabled) {
        res.setHeader('RateLimit-Status', 'DISABLED');
        return next();
      }

      res.setHeader('RateLimit-Status', 'ENABLED');
      const forwarded = req.headers['x-forwarded-for'];
      const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || '127.0.0.1';
      // Sanitize IP for Redis key
      const cleanIp = ip.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const key = `${prefix}${cleanIp}`;

      if (cleanIp === '127_0_0_1' || cleanIp === '__1' || cleanIp === '::1' || ip === '127.0.0.1' || ip === '::1') {
        return next();
      }

      const hits = await redis.incr(key);
      if (hits === 1) {
        await redis.pexpire(key, windowMs);
      }

      res.setHeader('RateLimit-Limit', maxRequests);
      res.setHeader('RateLimit-Remaining', Math.max(0, maxRequests - hits));

      if (hits > maxRequests) {
        return res.status(429).json({
          success: false,
          message,
        });
      }
      next();
    } catch (err) {
      // Fail open gracefully in case of Redis connection interruption
      next();
    }
  };
};

// General API rate limiter (300 requests per 15 mins)
export const apiRateLimiter = createRedisRateLimiter(
  'cache:rl:api:',
  300,
  15 * 60 * 1000,
  'Too many requests from this IP, please try again after 15 minutes'
);

// Stricter Auth & OTP rate limiter (20 attempts per 10 mins)
export const authRateLimiter = createRedisRateLimiter(
  'cache:rl:auth:',
  20,
  10 * 60 * 1000,
  'Too many authentication attempts, please try again in 10 minutes'
);
