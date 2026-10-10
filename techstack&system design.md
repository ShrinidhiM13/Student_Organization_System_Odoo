\# Antigravity Master Prompt — Skyline Student Organization System



\## Greenfield Project: Architecture, Prisma Schema, Backend \& Production System Design



Act as a senior software architect, database engineer, backend engineer, and distributed systems specialist. Build \*\*Skyline Student Organization System from scratch\*\* as a new, production-oriented application.



This is a greenfield project. There is no existing application architecture that must be preserved. Establish the project structure, database schema, backend services, frontend architecture, infrastructure integrations, and development workflow from the ground up.



The goal is to build a reliable, maintainable, secure, and scalable system that manages student memberships, events, fundraising, volunteers, ticket bookings, merchandise, announcements, payments, expenses, and financial reporting.



Do not generate an isolated Prisma schema or a superficial prototype. Design the database around the actual business workflows and implement the critical system design safeguards from the beginning.



\## 1. Mandatory Technology Stack



Use the following stack:



\- \*\*Frontend:\*\* React with TypeScript.

\- \*\*UI Components:\*\* shadcn/ui with a consistent, accessible design system, and tailwind.

\- \*\*Server State:\*\* TanStack Query for API data fetching, caching, mutations, and cache invalidation.

\- \*\*Client State:\*\* Zustand for local UI state and transient client-side preferences.

\- \*\*Backend:\*\* Node.js with TypeScript. Choose Express or Fastify based on maintainability and ecosystem compatibility.

\- \*\*Database:\*\* MySQL.

\- \*\*ORM:\*\* Prisma ORM.

\- \*\*Caching and Coordination:\*\* Redis.

\- \*\*Background Jobs:\*\* BullMQ.

\- \*\*Email:\*\* SMTP.

\- \*\*Payments:\*\* Razorpay.

\- \*\*Real-Time Updates:\*\* WebSockets.

\- \*\*Image and Media Storage:\*\* Cloudinary.



Use a modular monolith initially, with clear module boundaries. Do not introduce microservices, Kubernetes, or unnecessary infrastructure without a justified requirement.



Use maintained, compatible package versions and document important version choices.



\## 2. Establish the Project Architecture



Create a clean project structure with separate frontend, backend, database, worker, shared types, configuration, and testing responsibilities.



Define clear boundaries for:



\- HTTP API and request validation.

\- Authentication and authorization.

\- Domain services and business rules.

\- Prisma data access.

\- MySQL transactions.

\- Redis caching and coordination.

\- BullMQ queues and workers.

\- Razorpay integration.

\- SMTP delivery.

\- WebSocket authentication and event broadcasting.

\- Cloudinary uploads.

\- Logging, monitoring, auditing, and recovery.



Organize the backend by domain rather than placing all business logic in controllers or creating an unnecessarily complicated layered architecture.



Define API contracts, consistent error responses, pagination, filtering, sorting, and validation conventions before implementing the modules.



\## 3. Design the Prisma Schema First



Create a complete, normalized, production-ready Prisma schema for the entire application.



Before writing the schema, translate the functional requirements into entities, relationships, constraints, and lifecycle states.



Requirements:



\- Use appropriate normalization, generally targeting 3NF where practical.

\- Use stable primary keys, foreign keys, explicit relationships, and meaningful model names.

\- Define appropriate unique constraints, composite constraints, and indexes.

\- Choose suitable field types, enums, defaults, and nullability.

\- Use precise decimal types for monetary amounts.

\- Establish consistent timestamp and timezone conventions.

\- Model role assignments independently from user identity and membership.

\- Preserve historical records when roles change, events are cancelled, or products are archived.

\- Use explicit lifecycle states for bookings, payments, refunds, reimbursements, and orders.

\- Define safe referential actions and avoid accidental cascading deletion of critical records.

\- Avoid unnecessary duplication, generic polymorphic relationships without integrity protection, and excessive JSON fields.

\- Add database constraints for important invariants wherever supported.

\- Document any business rules that require application-level enforcement.



Generate a clear entity relationship diagram and explain the major relationships before proceeding with implementation.



The schema must support all six roles:



1\. Club President.

2\. Treasurer.

3\. Event Head.

4\. Member.

5\. Volunteer.

6\. Visitor / Non-Member.



A user must be able to hold compatible roles simultaneously. For example, becoming an Event Head must not remove their membership, payment history, event registrations, or other historical records.



\## 4. Build the Application Modules



Design the schema and backend around these interconnected domains:



\- User accounts, authentication, roles, and permissions.

\- Membership plans, renewals, dues, and membership benefits.

\- Events, registrations, ticket types, capacity, and attendance.

\- Event Head assignments, volunteer assignments, and task management.

\- Fundraising events, target amounts, cash collections, and progress.

\- Ticket bookings, QR tickets, reservations, cancellations, and refunds.

\- Merchandise catalog, size-specific stock, orders, online payments, and campus collection.

\- Budgets, income, expenses, reimbursement claims, and financial reports.

\- Sponsors, sponsorship contributions, and receipt generation.

\- Public and internal announcements, website content, blogs, and email delivery.

\- Audit logs, activity history, and notifications.



Use a consistent domain model so that dashboards, reports, and business workflows derive from authoritative records rather than independent, conflicting copies of data.



\## 5. Concurrency and Race Condition Protection



Design the system to remain correct when multiple users, API instances, webhook handlers, and background workers act concurrently.



For every critical operation, identify the invariant and select an appropriate protection mechanism:



\- MySQL transactions.

\- Atomic conditional updates.

\- Unique constraints.

\- Optimistic concurrency control.

\- Row-level locking when necessary.

\- Appropriate transaction isolation.

\- Idempotency keys.

\- Bounded deadlock retries.

\- Safe inventory reservations.

\- Consistent lock ordering.



Never rely exclusively on frontend validation, disabled buttons, Redis locks, or real-time updates to protect business invariants.



MySQL must be the source of truth for ticket capacity, bookings, merchandise stock, payment state, and financial records.



Document the race conditions, protection mechanisms, failure behavior, and recovery procedure for each critical workflow.



\## 6. Ticket Booking and Seat Reservations



Implement a concurrency-safe booking lifecycle.



\- Prevent event capacity from being exceeded.

\- Support general-admission capacity reservations.

\- Implement individual seat reservations only if assigned seating is part of the actual requirements.

\- Use temporary reservations with expiry times.

\- Prevent two users from reserving the same seat.

\- Prevent expired reservations from being confirmed.

\- Release inventory safely after valid expiry or cancellation.

\- Make reservation cleanup safe across multiple workers and application instances.

\- Avoid holding database transactions open while waiting for payment.

\- Prevent duplicate bookings and ticket generation.

\- Preserve booking, attendance, cancellation, and refund history.



Treat database constraints and atomic database operations as the final protection against overselling.



\## 7. Razorpay Payment Reliability



Design secure payment workflows for event tickets, membership dues, and merchandise.



\- Calculate amounts on the backend.

\- Create local pending payment records.

\- Reserve applicable inventory safely.

\- Create Razorpay orders through the backend.

\- Verify payment completion server-side.

\- Verify webhook signatures using the raw request body.

\- Handle duplicate, delayed, and out-of-order webhook events.

\- Make payment processing idempotent.

\- Prevent duplicate confirmations, refunds, and financial entries.

\- Handle timeouts without assuming that a payment failed.

\- Reconcile unresolved payment and booking states.

\- Preserve immutable financial history and use adjustments or reversals for corrections.



Never perform external network requests inside long-running database transactions.



Define state transitions and recovery workflows for payment pending, successful, failed, refunded, and uncertain outcomes.



\## 8. Redis, BullMQ, and Background Jobs



Use Redis for caching, rate limiting, and justified coordination. Use BullMQ for asynchronous and scheduled workloads.



Implement background jobs for:



\- Bulk email delivery.

\- Membership renewal reminders.

\- Booking expiry.

\- Payment reconciliation.

\- Notifications.

\- Fundraising updates.

\- Merchandise processing.

\- Transactional outbox delivery.

\- Scheduled cleanup and maintenance.



Configure bounded retries, exponential backoff with jitter, idempotent processing, failed-job handling, graceful worker shutdown, and queue monitoring.



Do not store authoritative financial or booking state exclusively in Redis or queue payloads.



Evaluate the transactional outbox pattern for changes that must reliably trigger notifications, background jobs, or WebSocket events. Ensure committed database changes can be recovered if event publishing fails.



\## 9. WebSockets and Real-Time Dashboards



Implement authenticated and authorized WebSocket connections for relevant real-time updates.



Support:



\- Event availability.

\- Booking confirmations.

\- Attendance and check-in counts.

\- Volunteer task progress.

\- Fundraising collections.

\- Merchandise stock and order status.

\- Payment and reimbursement status.

\- Financial dashboard refreshes.



Publish critical updates after database commits. Use reliable event publication for important business changes.



Authorize every channel subscription and scope events by role, assigned event, and permissions. Handle reconnects and missed updates by refreshing authoritative server data.



Integrate updates with TanStack Query. Do not duplicate server-owned application data in Zustand.



\## 10. Frontend State and UI Architecture



Use TanStack Query for server-owned data and Zustand for transient client-side state.



Establish reusable components, forms, validation, loading states, error handling, confirmation dialogs, accessible controls, and responsive layouts using shadcn/ui.



Implement role-aware navigation and interfaces, but enforce all permissions on the backend.



Use safe optimistic updates only where rollback is reliable. Never display an optimistic payment or booking as confirmed before authoritative verification.



\## 11. Cloudinary and SMTP



Implement secure Cloudinary uploads with server-side authorization, upload restrictions, environment-based credentials, and persistent asset references.



Handle orphaned media and cleanup failures without breaking historical records.



Implement SMTP delivery through BullMQ workers. Support scheduled announcements, event-specific bulk emails, renewal reminders, and transaction notifications.



Track delivery attempts and failures. Use batching, bounded concurrency, retry policies, and deduplication. Do not block API requests while sending emails.



\## 12. Financial Integrity



Use MySQL and Prisma transactions to maintain consistent financial records.



\- Record membership dues, ticket revenue, merchandise revenue, fundraising collections, sponsorship contributions, expenses, and reimbursements.

\- Preserve historical transactions and approval records.

\- Prevent duplicate income and expense entries.

\- Restrict financial operations to authorized roles.

\- Prevent users from approving their own expense claims.

\- Support auditable corrections through adjustments or reversals.

\- Derive financial reports from authoritative records.

\- Reconcile Razorpay transactions with local payment records.

\- Make fundraising totals concurrency-safe.

\- Preserve the relationship between events, collections, expenses, and financial reports.



\## 13. Security and Production Readiness



Implement:



\- Secure password hashing and password-reset workflows.

\- Backend authentication and role-based authorization.

\- Input validation and output sanitization.

\- Rate limiting and abuse prevention.

\- Secure webhook processing.

\- Secret management.

\- Least-privilege credentials.

\- Structured logging with sensitive data redaction.

\- Immutable audit history for critical operations.

\- Database backups and tested restore procedures.

\- Health checks, graceful shutdown, and safe startup.

\- Monitoring for queue failures, payment discrepancies, inventory inconsistencies, and dependency outages.



Create a `.env.example` containing placeholders only. Never commit credentials or expose server secrets to the frontend.



Inspect deployment configuration for the canonical production URL. If it is not yet configured, use explicit environment placeholders rather than inventing a domain.



\## 14. Testing and Failure Recovery



Create unit, integration, and concurrency tests.



Explicitly test:



\- Simultaneous attempts to book the final available ticket.

\- Simultaneous attempts to purchase the final merchandise unit.

\- Duplicate requests and webhook deliveries.

\- Payment timeouts and reconciliation.

\- Expired reservations.

\- Database deadlocks and retry behavior.

\- Worker crashes and repeated jobs.

\- Redis and SMTP outages.

\- Partial failure between database commits and external side effects.

\- Unauthorized role escalation.

\- Role upgrades and downgrades without data loss.

\- Financial integrity and self-approval prevention.

\- WebSocket authorization and reconnection.



Use deterministic concurrency testing where possible and run integration tests against MySQL rather than relying exclusively on mocks.



\## 15. Implementation Order



Follow this sequence:



1\. Analyze the functional requirements and define domain boundaries.

2\. Produce the architecture diagram and entity relationship diagram.

3\. Finalize the normalized Prisma schema and business constraints.

4\. Establish the project structure, configuration, and database migrations.

5\. Implement authentication, authorization, and core domain services.

6\. Implement bookings, inventory, and payment processing with concurrency protection.

7\. Implement financial workflows and auditability.

8\. Implement Redis, BullMQ, SMTP, Cloudinary, and WebSocket integrations.

9\. Build frontend interfaces and dashboards.

10\. Add automated tests, recovery mechanisms, and monitoring.

11\. Document setup, migrations, environment variables, deployment, backups, and operations.



Validate the Prisma schema, generate the Prisma Client, run migrations against a development database, and execute the relevant test suite.



Do not claim a feature is implemented or production-ready unless it has actually been built and validated.



\## Final Success Criteria



Deliver a new Skyline Student Organization System with a normalized Prisma/MySQL data model, clear modular architecture, secure backend, functional frontend, reliable payment and booking workflows, concurrency protection, recoverable background jobs, real-time updates, and comprehensive testing.



\*\*Prioritize correctness, maintainability, security, data integrity, and recoverability over unnecessary complexity. Build the foundation correctly before expanding functionality.\*\*



