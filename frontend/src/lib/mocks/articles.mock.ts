import { BlogPost } from "@/types";

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: "art-01",
    title: "Behind the Curtain: Organizing the 2026 Skyline Spring Gala",
    slug: "organizing-2026-skyline-spring-gala",
    summary: "How our committee managed a 200-person capacity venue, negotiated student discounts with suppliers, and launched Seat Rescue to ensure zero wasted seats.",
    content: `## The Challenge of Campus Scale

Every student association eventually encounters the bottleneck of popularity: you secure a beautiful venue with a strict fire-code capacity of 200 people, and 350 students want tickets. In previous years, that meant frantic WhatsApp groups, scalpers reselling tickets for cash in the student center, and empty seats on gala night when students who paid couldn't make it.

### Transparent Allocation & Zero Waste

This year, the Skyline Executive Board committed to complete algorithmic transparency:
1. **Tiered Pricing:** ₹199 for active dues-paying members, ₹399 for general campus admission.
2. **First-Come, First-Served Waitlisting:** Strictly capped at 20% of total capacity (40 slots) to avoid false hope.
3. **Automated Seat Rescue:** The moment an attendee cancels, their refund processes directly through the payment gateway, and the seat is immediately offered to position #1 in the queue.

### Budget Breakdown

Running a gala requires strict financial discipline:
- Venue & Audio/Visual: ₹12,500
- Catering & Refreshments: ₹28,000
- Photography & Program Print: ₹4,500
- Projected Gross Ticket Revenue: ₹52,000

By keeping our books transparent and linking receipts directly to our digital ledger, every club member can see exactly how student dues are reinvested into our community.`,
    coverImage: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80",
    author: {
      id: "usr-01",
      name: "Aarav Sharma",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      role: "President & Organizing Chair",
    },
    category: "Event Recap",
    tags: ["Events", "Budgeting", "Gala", "Seat Rescue"],
    readingTimeMinutes: 5,
    visibility: "PUBLIC",
    status: "PUBLISHED",
    publishedAt: "2026-10-08T10:00:00Z",
    createdAt: "2026-10-06T12:00:00Z",
    updatedAt: "2026-10-08T09:45:00Z",
    linkedEventId: "evt-gala-2026",
    linkedEventTitle: "Skyline Annual Spring Gala 2026",
    seoTitle: "Behind the Curtain: Organizing the Skyline Spring Gala | Skyline Blog",
    seoDescription: "An inside look at capacity planning, budgeting, and Seat Rescue for the largest student association gala.",
    altText: "Illuminated glass banquet hall decorated for the annual gala dinner",
    versions: [
      {
        versionNumber: 2,
        title: "Behind the Curtain: Organizing the 2026 Skyline Spring Gala",
        content: "Updated with final budget figures and ticket release schedules.",
        savedAt: "2026-10-08T09:45:00Z",
        authorName: "Marcus Thorne",
        changeNote: "Added finalized catering line items",
      },
      {
        versionNumber: 1,
        title: "Draft: Behind the Scenes of Spring Gala",
        content: "Initial rough draft and outline of gala preparations.",
        savedAt: "2026-10-06T12:00:00Z",
        authorName: "Marcus Thorne",
        changeNote: "Initial draft creation",
      },
    ],
  },
  {
    id: "art-02",
    title: "Eliminating Institutional Amnesia: The Club Memory Architecture",
    slug: "eliminating-institutional-amnesia-club-memory",
    summary: "When student leaders graduate, years of contacts, budgets, and operational lessons often vanish into personal Google Drives. Here is how Skyline preserves organizational continuity.",
    content: `## The Yearly Brain Drain

Student organizations face a structural vulnerability that commercial startups don't: 100% executive turnover every 12 to 24 months. When the president graduates or the treasurer finishes their final semester, their hard-won knowledge—which vendor gives discounts, how room reservations actually work, what the real cost of hoodie printing was—frequently disappears with them.

### Introducing Club Memory

Skyline's Club Memory module treats organizational knowledge as a perpetual asset:
- **Automated Historical Assembly:** Events, financials, task boards, and minutes are indexed by academic year and semester.
- **Structured Handover Packages:** Both incoming and outgoing leaders review a dedicated checklist before access transfer is signed off.
- **Audit Discrepancy Highlighting:** Unresolved equipment returns or open reimbursements are flagged before the outgoing officer surrenders administrative credentials.`,
    coverImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    author: {
      id: "usr-02",
      name: "Hannah Vance",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
      role: "President, Skyline Student Org",
    },
    category: "Leadership",
    tags: ["Governance", "Handover", "Club Memory", "Best Practices"],
    readingTimeMinutes: 4,
    visibility: "PUBLIC",
    status: "PUBLISHED",
    publishedAt: "2026-10-02T14:30:00Z",
    createdAt: "2026-10-01T08:00:00Z",
    updatedAt: "2026-10-02T14:20:00Z",
    seoTitle: "Eliminating Institutional Amnesia in Student Organizations | Skyline",
    seoDescription: "How Skyline's Club Memory preserves organizational history across academic years.",
    altText: "Student association leaders reviewing handover documents around a conference table",
    versions: [],
  },
  {
    id: "art-03",
    title: "Treasurer's Playbook: Mid-Semester Audit & Frictionless Reimbursements",
    slug: "treasurers-playbook-mid-semester-audit",
    summary: "A practical guide to the Receipt-to-Books module, duplicate submission detection, and reconciling student dues with our double-entry ledger.",
    content: `## Transparent Student Ledgers

Every dollar collected through student dues is public trust. In this technical update for active members and officers, Treasurer Alex Chen explains how automated OCR receipt capture and duplicate-detection warnings keep our accounts balanced without requiring volunteers to keep paper receipts in their backpacks.`,
    coverImage: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    author: {
      id: "usr-03",
      name: "Alex Chen",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      role: "Treasurer",
    },
    category: "Finance & Budgets",
    tags: ["Treasury", "Receipt-to-Books", "Audit", "Financials"],
    readingTimeMinutes: 6,
    visibility: "MEMBERS_ONLY",
    status: "PUBLISHED",
    publishedAt: "2026-09-28T16:00:00Z",
    createdAt: "2026-09-26T11:00:00Z",
    updatedAt: "2026-09-28T15:50:00Z",
    seoTitle: "Treasurer's Playbook & Financial Audit | Skyline Members Only",
    seoDescription: "Internal financial audit guidelines and Receipt-to-Books workflow.",
    altText: "Spreadsheet and digital receipts being reviewed on a laptop",
    versions: [],
  },
];
