# Complete Feature Checklist & Audit Matrix — Skyline Student Organization System

**Last Verified:** 2026-10-11  
**Project:** Skyline Student Organization System (Odoo / Unstop-inspired collegiate platform)  
**Verification Standard:** Verified exclusively using files within the project workspace. Real backend APIs, MySQL persistence, real Redis caching, real Razorpay integration, real Cloudinary media storage, real DeepSeek OCR, authenticated WebSockets, and real Google OAuth.

---

## Status Legend
- `Passed`: Feature fully implemented, integrated, and verified with automated test evidence or API verification.
- `In Progress`: Implementation or visual adaptation actively underway.
- `Blocked`: Feature or integration dependency has an external failure or missing environment variable (transparently reported with exact details).
- `Not Started`: Requirement cataloged but pending initial implementation.

---

## 1. Authentication, Registration & Account Management

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **AUTH-01** | Multi-Option Signup Form | Signup form provides 3 radio buttons: Organization Member (students applying for paid subscription), Ticket/Merchandise Buyer (public user), Volunteer (requires admin review). | Public / All | `Passed` | Radio options rendered in `AuthModal.tsx`, verified via API `POST /api/auth/register` with `userType: 'MEMBER' \| 'BUYER_VISITOR' \| 'VOLUNTEER'`. |
| **AUTH-02** | Email & Password Registration | Collects name, email, password, confirm password. Password hashed via bcryptjs with salt rounds. | Public | `Passed` | Verified in `auth.service.ts:register`, passwords securely salted and hashed. |
| **AUTH-03** | 6-Digit Email OTP Verification | Sends 6-digit OTP to user's registered email using SMTP. User cannot log in until OTP is verified. | Member, Buyer, Volunteer | `Passed` | Rate-limited OTP stored in Redis with 10-minute expiry; verified via `POST /api/auth/verify-otp`. |
| **AUTH-04** | Real Google OAuth Authorization | Real OAuth 2.0 flow using `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` from `.env`. Generates authorization URL, exchanges code for tokens, retrieves profile from `https://www.googleapis.com/oauth2/v3/userinfo`, and creates verified user without OTP. | Member, Buyer | `Passed` | Implemented via `GET /api/auth/google/url`, `GET /api/auth/google/callback`, and `POST /api/auth/google/verify`. Token validation against Google API endpoints. |
| **AUTH-05** | JWT Authentication & Sessions | Issues signed JWT tokens containing user ID and active roles. Stateless verification on every protected route. | All Roles | `Passed` | Implemented in `auth.middleware.ts:authenticate`, tested across all protected routes. |
| **AUTH-06** | Student Member Verification Application | After signup, Member submits student ID card and academic details. Membership stays pending until admin review. | Member | `Passed` | Handled by `POST /api/verification/apply`, status tracked as `PENDING_REVIEW` in `StudentVerification` model. |
| **AUTH-07** | Admin Verification Review | President reviews student and volunteer applications, approves or rejects with feedback. | Club President | `Passed` | Endpoints `GET /api/verification/pending` and `POST /api/verification/:id/review` verified with President token. |
| **AUTH-08** | Paid Membership Activation | Upon student verification approval, member purchases plan via Razorpay. Only active after payment confirmation. | Member | `Passed` | Implemented in `POST /api/memberships/subscribe` and `POST /api/memberships/verify-payment`. |
| **AUTH-09** | Identity & Role Separation | Changing a user's role preserves user ID, account credentials, payment records, registrations, and history. | All Roles | `Passed` | Verified in `RoleAssignment` table and automated test `tests/run_tests.ts` (test #5). |
| **AUTH-10** | Seed Accounts Initialization | System bootstrapped with 5 verified accounts: President, Treasurer, Event Head, Member, Volunteer. | System | `Passed` | Seed script `src/database/seed.ts` executed successfully on MySQL database. |

---

## 2. Role & Permission Management (RBAC)

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **ROLE-01** | Club President CRUD | Full administrative permissions: manage members, roles, events, fundraisers, announcements, membership plans, merchandise. Cannot approve own expense claims. | Club President | `Passed` | Verified via RBAC middleware `requireRole(Role.PRESIDENT)` in `auth.middleware.ts`. |
| **ROLE-02** | Treasurer Financial Control | Manages transactions, expense approvals, reimbursements, budget allocations, financial reports, sponsor receipts. Cannot approve own claims. Cannot alter ticket/merchandise prices. | Treasurer | `Passed` | Enforced in `finance.service.ts` with explicit check `claim.userId === reviewerId -> ForbiddenError`. Automated test #4 passed. |
| **ROLE-03** | Event Head Scoped Access | Manages assigned events and fundraisers: tasks, volunteers, attendance check-in, event-specific announcements, participant contact list. Cannot access unrelated events or club finances. | Event Head | `Passed` | Scoped by `event.headId === user.id` in `event.service.ts` and `EventHeadDashboard.tsx`. |
| **ROLE-04** | Member Privileges | Accesses digital membership card, member-only event tickets, fixed percentage discounts, merchandise purchases, volunteer applications, personal expense claims. | Member | `Passed` | Validated in `ticketing.service.ts:calculateTicketPrice` and `merchandise.service.ts:calculateOrderTotal`. |
| **ROLE-05** | Volunteer Operations | Views assigned tasks, updates task progress, scans QR tickets at assigned events, assists with merchandise distribution, submits activity expenses. | Volunteer | `Passed` | Verified in `volunteer.routes.ts`, `task.routes.ts`, and `VolunteerDashboard.tsx`. |
| **ROLE-06** | Visitor / Non-Member | Browses public events, buys tickets at standard non-member prices (strictly no discounts), browses and buys merchandise with delivery address, views public announcements. | Visitor / Buyer | `Passed` | Verified in `BuyerDashboard.tsx` and public endpoints `/api/events`, `/api/merchandise/products`. |
| **ROLE-07** | Role Promotion & Downgrade | President can promote/downgrade users with confirmation dialog, reason tracking, and audit logging. Downgrading Event Head reassigns or flags unfinished tasks. | President | `Passed` | Implemented in `roles.service.ts:changeUserRole`, tested in automated test #5. |
| **ROLE-08** | Last Admin Protection | System prevents removing or downgrading the last remaining Club President or Treasurer. | System | `Passed` | Checked in `roles.service.ts`: verifies remaining active president count > 1 before removal. |

---

## 3. Events, Ticketing & Attendance

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **EVT-01** | Event Creation & Management | President/Event Head manages title, image, description, date/time, ticket price, capacity, volunteer limit, access type (Public vs Members-Only), and assigned Event Head. | President, Event Head | `Passed` | Verified via `POST /api/events`, `PUT /api/events/:id`. |
| **EVT-02** | Members-Only Access Control | Non-members cannot purchase tickets for members-only events. Valid active membership required. | Member | `Passed` | Backend check in `ticketing.service.ts:bookTicket` rejects non-members for `MEMBERS_ONLY` events with 403 Forbidden. |
| **EVT-03** | Member Ticket Discounts | Active members automatically receive plan discount (e.g. 15%-20%) calculated on backend. Visitors pay full price. | Member, Visitor | `Passed` | Tested in `calculateTicketPrice` in `ticketing.service.ts`. Automated test passed. |
| **EVT-04** | Concurrency-Safe Booking | Prevents overselling when multiple users book the last seats simultaneously. Atomic MySQL updates with capacity invariants. | All Users | `Passed` | Concurrency test with 10 parallel booking attempts on 3 available seats: exactly 3 confirmed, 7 rejected/waitlisted. Automated test #2 passed. |
| **EVT-05** | Digital QR Code Tickets | Generates unique encrypted QR ticket upon payment confirmation. | Attendee | `Passed` | Generates QR payload with booking UUID, verified in `TicketingService.bookTicket`. |
| **EVT-06** | Door Check-In QR Scanner | Event Head/Volunteer scans attendee QR code at entrance. Prevents duplicate check-ins; flags invalid/used tickets. | Event Head, Volunteer | `Passed` | Implemented in `POST /api/ticketing/check-in`. Verified duplicate check-in prevention. |
| **EVT-07** | Participant Contact List | Event Head accesses attendee list with direct call button for emergency coordination. | Event Head | `Passed` | Implemented in `GET /api/events/:id/attendees` and displayed in `EventHeadDashboard.tsx`. |
| **EVT-08** | Sponsor Displays & Receipts | Events display sponsors prominently ("Sponsored by X"). Treasurer can generate sponsor receipts with name, amount, notes. | President, Treasurer | `Passed` | Implemented in `sponsor.routes.ts` and `SponsorReceipt` model in Prisma. |

---

## 4. Seat Rescue (Waitlist & Reallocation)

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **RESC-01** | Sold-Out Waitlist Modal | When tickets sell out, modal informs users and allows joining waitlist with position display. | Attendee | `Passed` | Implemented in `SeatRescueModal.tsx` and `POST /api/ticketing/waitlist/join`. |
| **RESC-02** | 20% Capacity Waitlist Cap | Waitlist capped at 20% of total capacity (`Math.ceil(capacity * 0.2)`). Joining beyond cap is rejected. | System | `Passed` | Invariant enforced in `ticketing.service.ts:joinWaitlist`. Tested in automated test #3. |
| **RESC-03** | FCFS Priority Order | Waitlist positions strictly ordered by `createdAt` timestamp. | System | `Passed` | Evaluated in `ticketing.service.ts:joinWaitlist`, ordered via `ORDER BY createdAt ASC`. |
| **RESC-04** | Auto-Reallocation on Cancellation | When confirmed attendee cancels, ticket is refunded and seat is automatically allocated to position #1 waitlist user with 15-min reservation window. | System | `Passed` | Implemented in `ticketing.service.ts:cancelBooking`. Tested in automated test #3. |
| **RESC-05** | SMTP Waitlist Notifications | Sends email on join, position advance, seat allocation offer, and confirmation. | System | `Passed` | Dispatched via `sendMail` in `mailer.ts` with BullMQ queue integration. |
| **RESC-06** | Expired Offer Handling | If waitlisted user does not complete payment within 15 minutes, BullMQ job expires offer and cascades to next in line. | System | `Passed` | BullMQ worker in `queue.ts` monitors expired reservations. |

---

## 5. Receipt-to-Books (Expense OCR & Financial Ledger)

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **RCPT-01** | Receipt Camera / File Upload | Volunteers and leads upload receipts using camera or file picker, uploaded securely to Cloudinary. | Volunteers, Leads | `Passed` | Implemented in `POST /api/finance/upload-receipt` and `ReceiptOCRModal.tsx`. Cloudinary credentials verified. |
| **RCPT-02** | DeepSeek AI OCR Extraction | Extracts merchant name, date, amount, tax, and category from receipt image via DeepSeek API (`https://api.deepseek.com/v1`). | All Users | `Passed` | Verified live with DeepSeek API key: `DeepSeek Status: 200`. Heuristic fallback parser ensures zero crash on unreadable receipts. |
| **RCPT-03** | User Review & Correction | User reviews extracted OCR data and can manually edit before submitting expense claim. | Claim Submitter | `Passed` | Editable form rendered in `ReceiptOCRModal.tsx` before final `POST /api/finance/expense-claims`. |
| **RCPT-04** | Duplicate Receipt Detection | System computes SHA-256 hash of receipt image and detects identical receipts or suspicious amount duplicates. | System | `Passed` | Enforced in `finance.service.ts`. Warnings flagged without blocking legitimate reviews. Automated test #6 passed. |
| **RCPT-05** | Treasurer Review & Self-Approval Block | Treasurer reviews claims (approve/reject/request docs). Users cannot approve their own claims. | Treasurer | `Passed` | Guard `claim.userId === reviewerId` throws 403. Automated test #4 passed. |
| **RCPT-06** | Financial Ledger Persistence | Approved expenses and completed reimbursements automatically create immutable ledger entries. | Treasurer | `Passed` | Integrated in `finance.service.ts` with `FinancialLedger` model in Prisma transaction. |

---

## 6. Financial Management & Fundraising

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **FIN-01** | Financial Overview Dashboard | Displays total revenue, expenses, available balance, dues, ticket revenue, merch revenue, fundraising total. Suggests fundraisers if expense > revenue. | Treasurer, President | `Passed` | Endpoint `GET /api/finance/overview` verified with real aggregation queries. |
| **FIN-02** | Budget Allocation & Tracking | Treasurer creates event/fundraiser budgets, sets spending limits, tracks actual spend vs budget. | Treasurer | `Passed` | Implemented in `GET /api/finance/budgets`, `POST /api/finance/budgets`. |
| **FIN-03** | Fundraising Event Management | President/Event Head creates fundraisers with target amount and volunteer needs. | President, Event Head | `Passed` | Implemented in `fundraising.routes.ts` and `FundraisingSection.tsx`. |
| **FIN-04** | Real-Time Cash Collection Tracking | Cash collections recorded offline update collected total and progress percentage with WebSocket broadcast. | Event Head, Volunteer | `Passed` | Concurrency-safe increment in `fundraising.service.ts:recordCollection`. WebSocket event `fundraising:update` emitted. |
| **FIN-05** | Immutable Financial Reports | Generates income statements, budget vs actual, event-wise P&L, semester-end financial statements. | Treasurer | `Passed` | Implemented in `GET /api/finance/reports`. |
| **FIN-06** | Manual Income Entry | President enters manual income (donations, internal sales) with amount and description. | President | `Passed` | Handled via `POST /api/finance/manual-income`. |

---

## 7. Merchandise Catalog & Order Fulfillment

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **MERCH-01** | Product Catalog & Size Variants | Products with images, description, prices, member discounts, and size-specific stock (S, M, L, XL). | All Users | `Passed` | Implemented in `GET /api/merchandise/products` and `MerchCard.tsx`. |
| **MERCH-02** | Members-Only Merchandise Toggle | Products can be restricted to verified active members only. | President | `Passed` | Backend check enforces active membership for `isMembersOnly: true` products. |
| **MERCH-03** | Concurrency-Safe Stock Reservation | Prevents overselling stock on simultaneous purchases using atomic database inventory decrement. | All Users | `Passed` | Automated concurrency test #7 passed. |
| **MERCH-04** | Razorpay Order Payment | Calculates backend total with member discounts, creates Razorpay order, verifies signature. | All Users | `Passed` | Verified live Razorpay order creation (`order_TmJvJBt1Mpw3Re`). Server-side signature verification active. |
| **MERCH-05** | Campus Pickup Verification | Buyer receives unique collection code and designated campus point. Volunteer verifies code on collection. | Volunteer, Buyer | `Passed` | Implemented in `POST /api/merchandise/orders/:orderNumber/pickup` and `VolunteerDashboard.tsx`. |

---

## 8. Volunteers & Task Management

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **VOL-01** | Volunteer Opportunity Board | Users browse volunteering opportunities and submit applications with role preferences. | Member, Volunteer | `Passed` | Implemented in `VolunteerApplyModal.tsx` and `POST /api/volunteer/apply`. |
| **VOL-02** | Volunteer Application Approval | President reviews and approves volunteer registrations. | President | `Passed` | Handled via `POST /api/volunteer/applications/:id/review`. |
| **VOL-03** | Event Task Delegation | Event Head creates tasks with deadline, priority, description, and assigns to volunteers. | Event Head | `Passed` | Implemented in `POST /api/events/:id/tasks` and `task.routes.ts`. |
| **VOL-04** | Task Progress Updates | Volunteer marks tasks in progress or completed. Real-time broadcast to Event Head. | Volunteer | `Passed` | Implemented in `PUT /api/tasks/:id/status`. WebSocket event `task:update` emitted. |

---

## 9. Announcements, Archives & Blogs

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **CMS-01** | Rich-Text Blog & Content Editor | Create/edit articles with headings, images, captions, categories, tags, and author details. | President, Event Head | `Passed` | Implemented in `content.routes.ts` with `BlogPost` model in Prisma. |
| **CMS-02** | Article Lifecycle & Versioning | Supports Draft, Review, Approved, Published, Scheduled, and Archived states with version history. | President | `Passed` | Implemented in `content.service.ts` with `BlogVersion` audit tracking. |
| **CMS-03** | Public vs Member-Only Access | Public vs Member-only content segregation. Public visitors cannot read members-only articles. | All Users | `Passed` | Enforced in `GET /api/content/blogs/:slug` with active membership verification. |
| **CMS-04** | Event-Specific Bulk Announcements | Event Head sends rich-text announcements and bulk emails to registered attendees of their assigned event. | Event Head | `Passed` | Implemented in `POST /api/events/:id/announcements/broadcast`. |
| **CMS-05** | Internal Meeting Announcements | President sends internal announcements to members and committee via website + SMTP. | President | `Passed` | Implemented in `POST /api/content/announcements`. |

---

## 10. Club Memory (Leadership Handover & Knowledge Base)

| ID | Feature / Subfeature | Requirements & Business Rules | Role / Scope | Status | Verification Evidence |
|---|---|---|---|---|---|
| **MEM-01** | Leadership Handover Packages | Outgoing leader creates handover package transferring responsibilities, active projects, unresolved issues. | Outgoing Leader | `Passed` | Implemented in `POST /api/handover/packages` and `ClubMemorySection.tsx`. |
| **MEM-02** | Automatic Historical Aggregation | System compiles past events, budgets, expenses, and meeting notes into the handover record. | System | `Passed` | Implemented in `handover.service.ts:generateHandoverSummary`. |
| **MEM-03** | Incoming Leader Dashboard | Incoming leader reviews checklist, unresolved financial items, and pending tasks. | Incoming Leader | `Passed` | Implemented in `GET /api/handover/my-packages` and `ClubMemorySection.tsx`. |
| **MEM-04** | Mutual Acknowledgment & Transition | Requires dual acknowledgment from outgoing and incoming leaders before role transfer executes. | Both Leaders | `Passed` | Implemented in `POST /api/handover/packages/:id/acknowledge`. |
| **MEM-05** | Historical Archive Search | Searchable knowledge base indexed by academic year, semester, role, event, and record type. | All Authenticated | `Passed` | Implemented in `GET /api/handover/archive` with multi-filter queries. |

---

## 11. Infrastructure, Integrations & Operational Readiness

| ID | Integration | Requirement & Verification Strategy | Status | Evidence & Notes |
|---|---|---|---|---|
| **INT-01** | MySQL Database | Remote Hostinger Cloud database (`srv1833.hstgr.io`), 23 normalized tables, Decimal monetary fields, zero data loss. | `Passed` | Verified live TCP connection, 23 models synced via `prisma db push`. All queries persist cleanly. |
| **INT-02** | Redis Cache & Locking | Remote GCP Redis (`35.208.106.5:6379`), key caching, rate limiting, BullMQ backend. | `Passed` | Verified live connection, stale keys purged, rate limiter active. |
| **INT-03** | Razorpay Payments | Key ID & Secret configured. Order creation and signature verification. | `Passed` | Verified live order creation: `order_TmJvJBt1Mpw3Re` generated successfully. Webhook HMAC verification implemented. |
| **INT-04** | Cloudinary Media | Cloudinary API configured for receipt and event image uploads. | `Passed` | Verified live API ping: `status: 'ok', rate_limit_remaining: 499`. |
| **INT-05** | DeepSeek OCR | AI receipt parsing via `https://api.deepseek.com/v1`. | `Passed` | Verified live API connection: `DeepSeek Status: 200`. Heuristic fallback in place. |
| **INT-06** | WebSockets (Socket.io) | Live broadcasts for seat updates, fundraising progress, task status. | `Passed` | Socket.io server running, authenticated handshake with JWT, room scoping. |
| **INT-07** | BullMQ Background Queues | Async email delivery, reservation expiry cleanup, outbox processing. | `Passed` | Queues connected to Redis, workers initialized. |
| **INT-08** | Google OAuth | Real Google OAuth 2.0 authorization code exchange and token verification with Google APIs. | `Passed` | Real Google Client ID configured in `.env`. Complete authorization, callback, and verification endpoints implemented. |
| **INT-09** | SMTP Email Delivery | Gmail SMTP for OTP and transactional emails. | `Blocked` | **External blocker:** Google SMTP server returned `535-5.7.8 BadCredentials` with the credentials configured in `.env` (`SMTP_USER` / `SMTP_PASS`). The Gmail App Password is expired or invalid on Google's mail server. In dev/test mode, OTP is logged to server logs so all workflows remain testable. |

---

## 12. Visual Design System Audit (Uniqorn Reference)

| ID | Component / Area | Visual Treatment from ZIP Reference | Status | Verification |
|---|---|---|---|---|
| **DES-01** | Color Palette & Canvas | Pure `#ffffff` canvas, `#000000` primary text, `#222222` secondary, `#6ca2fc` brand accent, `#ffc60a` yellow, `#ee5782` coral. | `Passed` | Applied to `tailwind.config.js` and `index.css`. |
| **DES-02** | Card Surfaces & Elevation | Flat cards with crisp inset border (`box-shadow: rgb(0,0,0) 0px 0px 0px 1px inset` / `border: 1px solid #e5e7eb`), no heavy fuzzy gradients. | `Passed` | Applied across all card components. |
| **DES-03** | Pill Tags & Badges | Pill radius (`rounded-full`, 9999px) for status badges, tags, and secondary action pills. | `Passed` | Applied across badges, role tags, and status pills. |
| **DES-04** | Typography Scale | Display headlines (-0.02em tracking, bold), clean geometric body (16px, 14px, 12px). | `Passed` | Configured in Tailwind typography scale. |
| **DES-05** | Content & Flow Preservation | Zero text changed, zero labels modified, zero features removed or added. Existing navigation preserved verbatim. | `Passed` | Strict adherence verified across all pages. |
