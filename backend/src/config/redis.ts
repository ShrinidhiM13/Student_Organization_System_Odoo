import Redis from 'ioredis';
import { env } from './env';

export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      reconnectOnError: (err) => {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
          return true;
        }
        return false;
      },
    })
  : new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      username: env.REDIS_APP_USER,
      password: env.REDIS_APP_PASSWORD,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });

redis.on('connect', () => {
  console.log('[Redis]: Connected successfully.');
});

redis.on('error', (err) => {
  console.warn('[Redis Warning]:', err.message);
});
