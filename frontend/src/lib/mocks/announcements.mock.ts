export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: "ALL_STUDENTS" | "ACTIVE_MEMBERS" | "OFFICERS_ONLY" | "VOLUNTEERS";
  channel: "EMAIL_AND_PORTAL" | "PORTAL_ONLY" | "EMAIL_ONLY";
  priority: "URGENT" | "IMPORTANT" | "GENERAL";
  sender: {
    name: string;
    role: string;
    email: string;
  };
  createdAt: string;
  deliveryStats: {
    sentCount: number;
    deliveredCount: number;
    openRatePercent: number;
  };
  tags: string[];
  isPinned?: boolean;
}

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ANN-104",
    title: "Spring Gala 2026 Sold Out — Seat Rescue Waitlist Queue Now Live",
    content:
      "All general admission and VIP tier tickets for the annual Spring Gala have officially sold out! If you did not secure a ticket, our automated Seat Rescue system is activated. Join the waitlist through the event portal to receive instant 15-minute claim invitations whenever attendees cancel.",
    audience: "ALL_STUDENTS",
    channel: "EMAIL_AND_PORTAL",
    priority: "URGENT",
    sender: {
      name: "Marcus Thorne",
      role: "Event Director",
      email: "marcus.thorne@skyline.org",
    },
    createdAt: "2026-10-09T14:30:00Z",
    deliveryStats: {
      sentCount: 1420,
      deliveredCount: 1412,
      openRatePercent: 78.4,
    },
    tags: ["Gala 2026", "Seat Rescue", "Ticketing"],
    isPinned: true,
  },
  {
    id: "ANN-103",
    title: "Mid-Term Leadership Handover Briefing & AY 2026-2027 Nominations",
    content:
      "Nominations for next year's Executive Board (President, Treasurer, and Operations Secretary) are now open. Outgoing officers are currently completing the AY 2025-2026 Club Memory audit checklists. Interested candidates should review the transition requirements.",
    audience: "ACTIVE_MEMBERS",
    channel: "EMAIL_AND_PORTAL",
    priority: "IMPORTANT",
    sender: {
      name: "Elena Rostova",
      role: "President",
      email: "elena.rostova@skyline.org",
    },
    createdAt: "2026-10-07T11:00:00Z",
    deliveryStats: {
      sentCount: 385,
      deliveredCount: 382,
      openRatePercent: 84.1,
    },
    tags: ["Elections", "Club Memory", "Leadership"],
    isPinned: true,
  },
  {
    id: "ANN-102",
    title: "Receipt-to-Books Expense Cutoff for Q3 Reconciliations",
    content:
      "Treasury reminder for all committee chairs and event volunteers: All outstanding physical and digital receipts for Q3 activities must be uploaded via the Receipt-to-Books OCR tool by Friday 5:00 PM to ensure direct reimbursement before the mid-term ledger freeze.",
    audience: "OFFICERS_ONLY",
    channel: "PORTAL_ONLY",
    priority: "IMPORTANT",
    sender: {
      name: "Maya Lin",
      role: "Treasurer",
      email: "maya.lin@skyline.org",
    },
    createdAt: "2026-10-04T09:15:00Z",
    deliveryStats: {
      sentCount: 24,
      deliveredCount: 24,
      openRatePercent: 95.8,
    },
    tags: ["Treasury", "Receipts", "Reimbursement"],
    isPinned: false,
  },
  {
    id: "ANN-101",
    title: "Winter Merchandise Pre-Orders Shipped & Available at Union Desk",
    content:
      "All pre-ordered Skyline Heavyweight Varsity Hoodies and embroidered dad caps have arrived on campus. Members who selected Union Pickup can present their membership QR code at the Student Activity Desk between 10 AM and 4 PM weekdays.",
    audience: "ACTIVE_MEMBERS",
    channel: "EMAIL_AND_PORTAL",
    priority: "GENERAL",
    sender: {
      name: "Devon Vance",
      role: "Inventory Lead",
      email: "devon.vance@skyline.org",
    },
    createdAt: "2026-09-28T16:45:00Z",
    deliveryStats: {
      sentCount: 372,
      deliveredCount: 369,
      openRatePercent: 69.2,
    },
    tags: ["Merchandise", "Apparel", "Pickup"],
    isPinned: false,
  },
];
