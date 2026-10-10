# Feature Modules Architecture Guide

This directory houses the domain business modules for the Student Organization System.
Each module is structured as a vertical slice within the modular monolith.

## Planned Modules (Per System Specification)
1. `auth` — Authentication, Sessions, Password Resets, Token management
2. `organizations` — Organization profile, multi-tenancy boundaries, settings
3. `members` — Member profiles, demographics, member directories
4. `memberships` — Membership plans, dues, activation, expiration, renewals
5. `events` — Event creation, publication, scheduling, venues
6. `ticketing` — Ticket tiers, purchasing, QR validation, check-in
7. `announcements` — Broadcast communications, audience targeting
8. `notifications` — Multi-channel notification dispatch
9. `merchandise` — Products, variants, orders, catalog
10. `inventory` — Stock levels, reservation, stock adjustments
11. `fundraising` — Campaigns, donations, contributor tracking
12. `tasks` — Volunteer assignments, status tracking
13. `finance` — Transactions, accounts, expense tracking, reimbursements
14. `dashboards` — Aggregated metrics and analytical reporting
15. `audit` — Security audit trail and immutable compliance logging

---

## Standard Module Structure

When implementing a feature module in subsequent stages, adhere to the following file layout:

```
modules/<feature>/
├── <feature>.routes.ts       # Declares HTTP routes, middleware, and controller bindings
├── <feature>.controller.ts   # Parses HTTP requests, calls service, returns uniform response
├── <feature>.service.ts      # Enforces business rules, transactions, and domain logic
├── <feature>.repository.ts   # Encapsulates Prisma queries and database persistence (when justified)
├── <feature>.schema.ts       # Zod schemas for request body, query, and path params
├── <feature>.types.ts        # Domain & DTO TypeScript interfaces
├── <feature>.mapper.ts       # Transforms database entities to safe client DTOs (optional)
└── <feature>.test.ts         # Unit & integration tests for the module
```

## Architectural Guidelines for Modules
1. **Module Independence**: Modules must not access another module's internal database tables or repositories directly. Use public service methods or events for cross-module coordination.
2. **Transaction Integrity**: Use Prisma interactive transactions (`prisma.$transaction`) for operations spanning multiple updates (e.g., ticket reservation + payment record + inventory adjustment).
3. **Server-Side Authorization**: Enforce permission checks (`requirePermission('feature.action')`) and organization scope (`requireOrganizationScope()`) on routes.
4. **Input Validation**: Validate every route with `validateRequest({ body, query, params })` using Zod schemas.
5. **No Controller Bloat**: Controllers must only handle HTTP concerns (status codes, request unwrapping, calling service). All business logic belongs in the service.
