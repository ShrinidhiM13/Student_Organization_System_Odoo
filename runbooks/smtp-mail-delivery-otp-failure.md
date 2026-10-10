# Incident: SMTP Email Delivery & OTP Failure

## Purpose
Operational recovery procedure when outgoing emails (6-digit verification OTPs, ticket QR confirmations, waitlist notifications) fail to deliver via Nodemailer and SMTP host.

## Impact
- New users cannot verify their email address or complete signup.
- Ticket buyers and member applicants do not receive booking confirmations or QR tickets.
- Waitlisted users are not notified when a seat is released under Seat Rescue.

## Symptoms
- Backend logs report:
  - `[Mailer Error] Invalid login: 535 5.7.8 Username and Password not accepted`
  - `[Mailer Error] connect ETIMEDOUT or ECONNREFUSED on port 587/465`
  - `[BullMQ] Job in email-queue failed after 3 attempts`
- Users contact support reporting they have not received the verification OTP code after 2 minutes.

## Severity
P1 — Signup and authentication flow blocker.

## Immediate Actions
1. Check backend console logs to verify whether Nodemailer encountered an authentication error or connection timeout.
2. Verify SMTP credentials in `.env`:
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `SMTP_FROM`
3. Check if the backend fell back to the simulated dev logger (`[DEV EMAIL SIMULATION] OTP for user@example.com is 123456`).

## Diagnosis
1. Test outbound connection to SMTP host:
   ```powershell
   Test-NetConnection -ComputerName smtp.gmail.com -Port 587
   ```
2. Verify Nodemailer transporter connection in isolation:
   ```powershell
   cd backend
   npx ts-node -e "import { transporter } from './src/config/mailer'; transporter.verify().then(() => console.log('SMTP Ready')).catch(console.error);"
   ```
3. If using Gmail SMTP with an App Password, verify that 2-Step Verification is active and the Google App Password has not been revoked.

## Recovery
1. **App Password Revoked / Expired**:
   - Generate a new Google App Password at `myaccount.google.com/apppasswords`.
   - Update `SMTP_PASS` in `.env` securely without committing to version control.
   - Restart the backend process.
2. **Provider Rate Limiting (e.g. Gmail 500 emails/day limit)**:
   - If sending volume exceeded daily consumer SMTP thresholds, switch `SMTP_HOST` to Hostinger SMTP or SendGrid/Amazon SES in `.env`.
3. **Queue Reprocessing**:
   - BullMQ is configured with automatic retries (3 attempts with exponential backoff).
   - Once connection is restored, failed jobs will auto-drain from `email-queue`.

## Validation
1. Send a test email via the CLI verification script:
   ```powershell
   cd backend
   npx ts-node -e "import { sendEmail } from './src/config/mailer'; sendEmail({ to: 'shrinidhimfreefire@gmail.com', subject: 'System Health Check', text: 'SMTP is operational' }).then(console.log).catch(console.error);"
   ```
2. Test end-to-end OTP dispatch via `/api/auth/send-otp`.

## Rollback
- In a local/development environment, `mailer.ts` automatically logs OTPs to stdout when SMTP credentials are invalid, allowing testing without blocking.

## Escalation
- Escalate to Club President (`shrinidhimfreefire@gmail.com`) if SMTP credentials require renewal from the organization's domain administrator.

## Do Not
- DO NOT expose raw SMTP passwords in error messages or logs.
- DO NOT bypass OTP verification in production code.

## Root Cause Follow-Up
- Set up monitoring alerts for failed BullMQ email jobs exceeding 5 failures in 10 minutes.
