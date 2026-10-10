# Incident: Razorpay Webhook & Payment Reconciliation Failure

## Purpose
Operational recovery procedure when online payments for memberships, event tickets, or merchandise succeed on Razorpay but fail to update to `PAID` / `CONFIRMED` in the Skyline database due to webhook delivery failures, signature mismatch, or network drops.

## Impact
- Customer's bank account or UPI is debited, but their event ticket, QR code, or membership status remains `PENDING` or gets cancelled.
- Potential duplicate payments if the user attempts checkout again.
- Discrepancy between Razorpay gateway balance and internal treasury ledger.

## Symptoms
- Student reports payment success in UPI app, but dashboard displays "Awaiting Payment" or "Reservation Expired".
- Server logs display:
  - `[Razorpay Webhook] Invalid signature verification failed`
  - `[Payment Error] Razorpay order_id mismatch or not found in database`
  - `Payment status remains PENDING beyond 15-minute expiry window`
- Razorpay Dashboard shows webhook deliveries with HTTP 400 or HTTP 500 status codes.

## Severity
P1 — Payment integrity and customer experience degradation.

## Immediate Actions
1. Instruct affected student/buyer NOT to initiate a second payment attempt while reconciliation is in progress.
2. Search for the Razorpay Payment ID (`pay_...`) or Order ID (`order_...`) in the Razorpay Merchant Dashboard.
3. Check the database `Payment` table for matching `gatewayOrderId`:
   ```sql
   SELECT id, userId, type, status, amount, gatewayOrderId, gatewayPaymentId FROM payments WHERE gatewayOrderId = 'order_...';
   ```

## Diagnosis
1. **Webhook Signature Validation**:
   - Verify `RAZORPAY_WEBHOOK_SECRET` in `.env` matches the secret configured in the Razorpay Webhook settings.
   - Ensure the raw request body is being passed to crypto HMAC SHA256 (`crypto.createHmac('sha256', secret).update(rawBody).digest('hex')`).
2. **Payment Callback vs Webhook Race**:
   - Check if frontend payment verification endpoint `/api/ticketing/verify-payment` was triggered before webhook arrived.
   - Both endpoints are idempotent: check if status was already set to `CONFIRMED`.
3. **Seat Reservation Timeout**:
   - Check if the 15-minute reservation timer expired before the user completed their OTP on the bank page:
   ```sql
   SELECT id, status, expiresAt FROM bookings WHERE id = '...';
   ```

## Recovery
1. **Manual Reconciliation via Razorpay Payment Verification**:
   - Use the payment verification endpoint with the verified payment credentials:
     - `razorpay_order_id`
     - `razorpay_payment_id`
     - `razorpay_signature`
2. **Administrative Override / Confirmation**:
   - If payment is confirmed captured on Razorpay Dashboard:
     - The Treasurer can execute the payment confirmation transaction in the database:
     ```sql
     UPDATE payments SET status = 'COMPLETED', gatewayPaymentId = 'pay_...', updatedAt = NOW() WHERE gatewayOrderId = 'order_...';
     UPDATE bookings SET status = 'CONFIRMED' WHERE id = '...';
     ```
   - Trigger QR ticket generation and send confirmation email.
3. **If Seat Was Reallocated under Seat Rescue**:
   - If the reservation expired and the ticket was re-allotted to a waitlist applicant before payment landed:
     - Initiate an automatic full refund on Razorpay Dashboard or through `/api/finance/refund`.
     - Notify the user explaining that the reservation window lapsed and their refund has been issued.

## Validation
1. Query the database to verify:
   - `Payment.status` is `COMPLETED`.
   - `Booking.status` is `CONFIRMED`.
   - `Event.availableSeats` accurately reflects confirmed count.
2. Verify QR ticket displays in the user's dashboard at `/dashboard/member` or `/dashboard/buyer`.

## Rollback
- Never mark a payment as `FAILED` if money was captured by Razorpay. Always initiate a formal refund through Razorpay rather than database deletion.

## Escalation
- Escalate to the Club Treasurer (`anishbarke9741@gmail.com`) and President for financial sign-off on manual adjustments.

## Do Not
- DO NOT manually set `payments.status = 'COMPLETED'` without verifying the payment status is `captured` on Razorpay Dashboard.
- DO NOT delete booking records.
- DO NOT share Razorpay API key secrets or webhook secrets in public chats or support emails.

## Root Cause Follow-Up
- Check Razorpay webhook retry logs in the Razorpay Developer settings.
- Ensure ngrok / webhook URL endpoint is publicly reachable and TLS certificate is valid.
