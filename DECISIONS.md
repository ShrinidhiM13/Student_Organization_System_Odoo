# Architecture & Design Decisions — Skyline Student Organization System

## 1. Modular Monolith Architecture
- **Decision:** Build a single repository with separate `backend` (Node.js + Express + TypeScript) and `frontend` (React + TypeScript + Vite + Tailwind CSS + shadcn/ui) directories.
- **Rationale:** Aligns with project requirements to avoid premature microservices while maintaining clean domain boundaries (Auth, Memberships, Events, Ticketing, Merchandise, Finance, Content, Handover).
  
## 2. Database & ORM   
- **Decision:** MySQL with Prisma ORM.
- **Rationale:** Explicit requirement. Provides strong relational schema integrity, foreign keys, transaction support (`prisma.$transaction`), and type safety.
- **Monetary Storage:** Use `Decimal(10, 2)` for all monetary fields (fees, ticket prices, product prices, expenses, budgets, collections) to prevent floating-point inaccuracies.
   
## 3. Role & Identity Separation
- **Decision:** Split user authentication/identity (`User`) from assigned roles (`RoleAssignment`) and active membership status (`MembershipSubscription`).
- **Rationale:** A user's identity is permanent. Roles can change (e.g., Member promoted to Event Head or Volunteer) without creating duplicate accounts or erasing historical data (such as past purchases, event registrations, or expense claims).

## 4. Concurrency Protection & Invariants
- **Decision:**
  - Ticket and merchandise inventory allocations use atomic transactional queries and conditional updates in MySQL (`UPDATE events SET availableSeats = availableSeats - ? WHERE id = ? AND availableSeats >= ?`).
  - Redis is used for fast caching, rate limiting, and BullMQ job management, but MySQL remains the single authoritative source of truth for financial transactions and inventory.

## 5. Seat Rescue (Waitlist & Reallocation)
- **Decision:** Waitlist capped at 20% of total capacity (using ceiling rounding for small capacity, e.g. `Math.ceil(capacity * 0.2)`).
- **Workflow:** When a ticket is cancelled, the next user in FCFS queue on the waitlist receives a time-bounded reservation (e.g. 15 minutes) and an email notification. If not completed, it rolls to the next waitlisted user.

## 6. Receipt-to-Books & OCR
- **Decision:** Integrated with DeepSeek API (configured in `.env`) for OCR receipt data parsing, with automatic fallback to heuristic parsing or manual user verification.
- **Safeguard:** Treasurer receives warnings on duplicate receipt hashes or suspicious amounts, but is not prevented from manual approval if verified legitimate.

## 7. Real-Time & Caching
- **Decision:** Socket.io with JWT authentication for live room-based broadcasts (e.g., event seat updates, fundraising progress, task updates).
- **Cache Invalidation:** TanStack Query handles targeted client invalidation rather than global cache clears.

## 8. Stitch MCP Design System & UI Architecture
- **Stitch Project:** `projects/1185013810468716929`
- **Design System ("Kinetic Campus"):** Asset `assets/aa7211a278674124bc9dfa5abbabb3e7`
- **Visual References Generated:**
  - Screen 1: Unstop-inspired Landing Page (`80c65d11502244129c395dbca6284277`)
  - Screen 2: Event Details, Dynamic Pricing & Seat Rescue (`33fa4bc4bdea472e81b03c60cbeebe08`)
  - Screen 3: Executive Governance Dashboard (`97a25bae9b954e238d2853aec5803804`)
- **UI Aesthetic & Philosophy:**
  - Unstop-inspired energetic collegiate tech platform: Electric Cobalt (`#2563EB`), Kinetic Cyan (`#06B6D4`), Deep Slate (`#0F172A`), Off-white Canvas (`#F8FAFC`).
  - Zero emojis, sparkles, or generic templates. Crisp hairline borders (`1px solid #E2E8F0`), Plus Jakarta Sans typography, Lucide SVG icons, tabular monospace numbers for monetary amounts.
  - Role-specific dynamic views with client-side state in Zustand and server data in TanStack Query.

