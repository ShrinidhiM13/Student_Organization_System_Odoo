# Incident: MySQL Database Connection or Query Failure

## Purpose
Operational recovery procedure for when the backend application cannot connect to the MySQL database instance on Hostinger (`srv1833.hstgr.io`) or experiences query timeouts and pool exhaustion.

## Impact
- Users cannot authenticate, view events, register, book tickets, or access member dashboards.
- All transactional APIs return HTTP 500 Internal Server Error.
- Active reservations cannot be confirmed or reconciled.

## Symptoms
- Backend console or PM2 logs show:
  - `PrismaClientInitializationError: Can't reach database server at srv1833.hstgr.io:3306`
  - `PrismaClientKnownRequestError: Timed out fetching a new connection from the pool`
  - `Error: P1001: Can't reach database server`
- `/api/health` endpoint responds with `{ "database": "disconnected" }` or times out.
- HTTP 500 errors spike across all API endpoints.

## Severity
P0 — Complete application degradation / outage.

## Immediate Actions
1. Confirm network connectivity from the server host to `srv1833.hstgr.io:3306`.
2. Inspect backend logs to check if the issue is a transient network timeout or persistent authentication/host refusal.
3. If host is alive, check connection pool utilization in Prisma.

## Diagnosis
1. Test raw TCP connection from the backend server:
   ```powershell
   Test-NetConnection -ComputerName srv1833.hstgr.io -Port 3306
   ```
2. Check Prisma connection string variables in `.env`:
   - `DATABASE_URL` (format: `mysql://USER:PASSWORD@srv1833.hstgr.io:3306/DATABASE?connection_limit=10&connect_timeout=15`)
3. Test Prisma connection directly with the Prisma CLI:
   ```powershell
   cd backend
   npx prisma db pull --print
   ```
4. Verify if database max connections limit was reached on the Hostinger MySQL server by checking Hostinger cPanel metrics.

## Recovery
1. **Network Transient Timeout**:
   - Restart the backend process to reset the Prisma Client connection pool:
     ```powershell
     npm run start
     ```
2. **Connection Pool Exhaustion**:
   - Verify that all transactional queries in `ticketing.service.ts` and `merchandise.service.ts` have proper timeouts and release client connections promptly.
   - Adjust `connection_limit` in `DATABASE_URL` if Hostinger plan permits higher concurrent pool allocations.
3. **Hostinger Outage / IP Whitelist**:
   - If Hostinger firewall is blocking outbound connections from the hosting IP, log in to Hostinger hPanel -> Remote MySQL, and ensure the server's public IP address is permitted.

## Validation
1. Verify database queries resolve properly:
   ```powershell
   cd backend
   npx ts-node -e "import { prisma } from './src/config/prisma'; prisma.user.count().then(c => console.log('Count:', c)).catch(console.error);"
   ```
2. Verify `/api/health` returns status `200 OK` with database connected.

## Rollback
- No database migrations or DDL changes should be executed during connection recovery.
- If schema drift occurred due to an incomplete migration, verify current schema state with:
  ```powershell
  npx prisma migrate status
  ```

## Escalation
- Escalate to Club President and Server Administrator if Hostinger infrastructure remains unreachable for > 15 minutes.
- Check Hostinger Status page (`status.hostinger.com`) for scheduled maintenance on server `srv1833`.

## Do Not
- DO NOT run `npx prisma migrate reset` or `npx prisma db push --force-reset` on the production database, as this drops all tables and causes catastrophic data loss.
- DO NOT hardcode new database credentials into source code.
- DO NOT disable database foreign key checks or constraints.

## Root Cause Follow-Up
- Review Prisma query telemetry for connection leaks.
- Implement Prisma query retry wrappers with exponential backoff for transient P1001 errors.
