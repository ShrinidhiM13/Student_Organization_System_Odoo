import { Request, Response, NextFunction } from 'express';
import { redis } from '../../config/redis';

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
      const forwarded = req.headers['x-forwarded-for'];
      const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || '127.0.0.1';
      // Sanitize IP for Redis key
      const cleanIp = ip.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const key = `${prefix}${cleanIp}`;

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
