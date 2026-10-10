import { WaitlistEntry } from "@/types";

export const INITIAL_SPRING_GALA_WAITLIST: WaitlistEntry[] = [
  {
    id: "wl-01",
    eventId: "evt-gala-2026",
    userId: "usr-101",
    userName: "Elena Rostova",
    userEmail: "elena.rostova@campus.edu",
    position: 1,
    status: "WAITING",
    joinedAt: "2026-10-09T14:15:00Z",
    notificationLog: [
      {
        timestamp: "2026-10-09T14:15:00Z",
        type: "JOINED",
        message: "Confirmation email sent via SMTP: Joined Spring Gala Waitlist at Priority Position #1.",
      },
    ],
  },
  {
    id: "wl-02",
    eventId: "evt-gala-2026",
    userId: "usr-102",
    userName: "Marcus Thorne",
    userEmail: "m.thorne@campus.edu",
    position: 2,
    status: "WAITING",
    joinedAt: "2026-10-09T14:32:10Z",
    notificationLog: [
      {
        timestamp: "2026-10-09T14:32:10Z",
        type: "JOINED",
        message: "Confirmation email sent via SMTP: Joined Spring Gala Waitlist at Priority Position #2.",
      },
    ],
  },
  {
    id: "wl-03",
    eventId: "evt-gala-2026",
    userId: "usr-103",
    userName: "Priya Patel",
    userEmail: "priya.patel@campus.edu",
    position: 3,
    status: "WAITING",
    joinedAt: "2026-10-09T15:04:45Z",
    notificationLog: [
      {
        timestamp: "2026-10-09T15:04:45Z",
        type: "JOINED",
        message: "Confirmation email sent via SMTP: Joined Spring Gala Waitlist at Priority Position #3.",
      },
    ],
  },
  {
    id: "wl-04",
    eventId: "evt-gala-2026",
    userId: "usr-104",
    userName: "Julian Alvarez",
    userEmail: "j.alvarez@campus.edu",
    position: 4,
    status: "WAITING",
    joinedAt: "2026-10-09T15:45:12Z",
    notificationLog: [
      {
        timestamp: "2026-10-09T15:45:12Z",
        type: "JOINED",
        message: "Confirmation email sent via SMTP: Joined Spring Gala Waitlist at Priority Position #4.",
      },
    ],
  },
  {
    id: "wl-05",
    eventId: "evt-gala-2026",
    userId: "usr-105",
    userName: "Chloe Bennett",
    userEmail: "c.bennett@campus.edu",
    position: 5,
    status: "WAITING",
    joinedAt: "2026-10-09T16:11:00Z",
    notificationLog: [
      {
        timestamp: "2026-10-09T16:11:00Z",
        type: "JOINED",
        message: "Confirmation email sent via SMTP: Joined Spring Gala Waitlist at Priority Position #5.",
      },
    ],
  },
];

export interface SeatRescueState {
  waitlist: WaitlistEntry[];
  recentCancellations: Array<{
    id: string;
    attendeeName: string;
    attendeeEmail: string;
    cancelledAt: string;
    refundAmount: number;
    allocatedToName: string;
    allocatedToEmail: string;
    status: "REFUNDED_AND_REALLOCATED";
  }>;
}

export const getWaitlistCap = (capacity: number): number => {
  if (capacity <= 0) return 0;
  // Documented 20% rule with minimum of 1 for small capacities
  return Math.max(1, Math.ceil(capacity * 0.2));
};
