# Incident: Redis Cache, Rate Limiter & BullMQ Queue Failure

## Purpose
Operational recovery procedure when the Redis instance (`35.208.106.5:6379`) becomes unreachable, rejects connections due to ACL authentication failure, or causes BullMQ background job queues to stall.

## Impact
- IP-based rate limiting cannot record or increment counters (defaults to fail-open in production).
- 6-digit email OTP transient storage and attempt counters cannot be stored or checked in Redis.
- BullMQ asynchronous queues (`email-queue` and `seat-rescue-queue`) fail to dispatch jobs.
- Expired seat reservations may not be purged automatically until queue workers recover.

## Symptoms
- Backend console logs indicate:
  - `[Redis] Connection Error: connect ETIMEDOUT 35.208.106.5:6379`
  - `WRONGPASS invalid username-password pair or user is disabled.`
  - `NOPERM this user has no permissions to run the 'info' command`
  - `Error: Queue "seat-rescue-queue" stalled: redis connection lost`
- User OTP verification reports "OTP expired or invalid" prematurely.

## Severity
P1 — Major feature degradation (Auth OTP and asynchronous job processing stalled).

## Immediate Actions
1. Verify if Redis server `35.208.106.5` is online and accessible over port 6379.
2. Verify Redis ACL credentials in `.env` (`REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`).
3. Note that the Redis server utilizes restricted ACLs for user `appuser` where `INFO` and unrestricted `KEYS` commands are disabled. Confirm that `enableReadyCheck: false` is maintained in `src/config/redis.ts`.

## Diagnosis
1. Test TCP reachability to Redis host:
   ```powershell
   Test-NetConnection -ComputerName 35.208.106.5 -Port 6379
   ```
2. Test Redis authentication using permitted keys:
   ```powershell
   cd backend
   node -e "const Redis = require('ioredis'); const r = new Redis({ host: '35.208.106.5', port: 6379, username: 'appuser', password: '...', enableReadyCheck: false }); r.ping().then(console.log).catch(console.error);"
   ```
3. Check BullMQ worker connection states:
   - Check if workers in `src/config/queue.ts` logged error events or disconnect handlers.

## Recovery
1. **Transient Network Disconnect**:
   - The ioredis client is configured with `retryStrategy` returning `Math.min(times * 100, 3000)`. Allow automatic reconnect if transient.
2. **Redis Restarted / Memory Full**:
   - If Redis restarted or memory was capped, run a targeted cache scan and purge for stale keys:
     ```powershell
     cd backend
     npx ts-node -e "import { redis } from './src/config/redis'; redis.keys('cache:*').then(keys => console.log('Stale keys:', keys));"
     ```
3. **Queue Stalls**:
   - Restart the backend worker process to re-register BullMQ worker consumers:
     ```powershell
     npm run start
     ```

## Validation
1. Verify Redis PING responds with `PONG`:
   ```powershell
   cd backend
   npx ts-node -e "import { redis } from './src/config/redis'; redis.ping().then(res => console.log('Redis Ping:', res));"
   ```
2. Verify OTP can be generated and retrieved:
   - Request an OTP from `/api/auth/send-otp` and observe log confirmation.

## Rollback
- No rollback mechanism exists for in-memory cache data.
- If Redis host is completely down, rate-limiting middleware fails gracefully, and database fallback handles user verification state.

## Escalation
- Escalate to DevOps / Cloud Administrator managing GCP VM `35.208.106.5` if the Redis daemon stopped or the VM is unreachable.

## Do Not
- DO NOT execute `FLUSHALL` or `KEYS *` with the restricted `appuser` ACL, as it triggers `NOPERM` errors and crashes unhandled promises.
- DO NOT remove `enableReadyCheck: false` from Redis configuration.

## Root Cause Follow-Up
- Review Redis memory policies (`maxmemory` and `maxmemory-policy volatile-lru`).
- Ensure fallback mechanisms allow critical paths to complete when Redis experiences intermittent latency.
