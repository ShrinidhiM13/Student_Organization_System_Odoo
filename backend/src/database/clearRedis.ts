import dotenv from 'dotenv';
import path from 'path';
import Redis from 'ioredis';

// Load root .env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

async function clearRedisCache() {
  console.log('Connecting to Redis...');
  const redisUrl = process.env.REDIS_URL;
  let redis: Redis;

  if (redisUrl) {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
      enableReadyCheck: false,
    });
  } else {
    redis = new Redis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      username: process.env.REDIS_APP_USER || 'default',
      password: process.env.REDIS_APP_PASSWORD,
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
      enableReadyCheck: false,
    });
  }

  try {
    const pingRes = await redis.ping();
    console.log('[REDIS PING SUCCESS]:', pingRes);

    const patterns = ['cache:*', 'app:*'];
    let totalDeleted = 0;

    for (const pattern of patterns) {
      try {
        let cursor = '0';
        do {
          const res = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
          cursor = res[0];
          const keys = res[1];
          if (keys.length > 0) {
            console.log(`Deleting ${keys.length} keys matching ${pattern}:`, keys);
            for (const k of keys) {
              await redis.del(k);
            }
            totalDeleted += keys.length;
          }
        } while (cursor !== '0');
      } catch (scanErr: any) {
        console.warn(`Could not SCAN pattern ${pattern}: ${scanErr.message}`);
      }
    }
    console.log(`[REDIS]: Cache cleared successfully! Total keys deleted: ${totalDeleted}`);
  } catch (err: any) {
    console.error('[REDIS CLEAR ERROR]:', err.message);
    throw err;
  } finally {
    redis.disconnect();
  }
}

clearRedisCache()
  .then(() => {
    console.log('Redis cache clear routine completed successfully.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Failed to clear redis cache:', err);
    process.exit(1);
  });
