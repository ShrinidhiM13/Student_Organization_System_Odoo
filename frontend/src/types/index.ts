// ==============================================================================
// SKYLINE STUDENT ORGANIZATION SYSTEM - TYPE DEFINITIONS
// ==============================================================================

export type RoleType = 
  | "ADMIN"
  | "PRESIDENT"
  | "SECRETARY"
  | "TREASURER"
  | "EVENT_MANAGER"
  | "INVENTORY_MANAGER"
  | "VOLUNTEER"
  | "MEMBER"
  | "GUEST";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  status: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";
  roles: RoleType[];
  membershipId?: string;
  membershipStatus?: "ACTIVE" | "EXPIRED" | "NONE";
  membershipValidUntil?: string;
  studentId?: string;
  phone?: string;
}

export interface OrganizationProfile {
  id: string;
  name: string;
  code: string;
  description: string;
  email: string;
  phone: string;
  website: string;
  logoUrl?: string;
  university: string;
  address?: string;
}

// ------------------------------------------------------------------------------
// EVENTS & SEAT RESCUE TYPES
// ------------------------------------------------------------------------------

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  memberPrice: number;
  capacity: number;
  soldCount: number;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: "Gala" | "Academic" | "Workshop" | "Social" | "Fundraiser" | "Competition";
  coverImage: string;
  startDate: string;
  endDate: string;
  venue: string;
  isVirtual: boolean;
  status: "UPCOMING" | "SOLD_OUT" | "COMPLETED" | "CANCELLED";
  totalCapacity: number;
  totalSold: number;
  ticketTiers: TicketTier[];
  waitlistEnabled: boolean;
  maxWaitlistCapacity: number; // 20% rule
  currentWaitlistCount: number;
  organizer: string;
  isPublished: boolean;
  isArchived: boolean;
  recapSummary?: string;
  galleryImages?: string[];
}

export type WaitlistStatus = 
  | "WAITING" 
  | "OFFERED" 
  | "CLAIMED" 
  | "EXPIRED" 
  | "CANCELLED";

export interface WaitlistEntry {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userEmail: string;
  position: number;
  status: WaitlistStatus;
  joinedAt: string;
  offerExpiresAt?: string;
  notificationLog: Array<{
    timestamp: string;
    type: "JOINED" | "POSITION_UPDATE" | "SEAT_OFFERED" | "CONFIRMED" | "EXPIRED";
    message: string;
  }>;
}

// ------------------------------------------------------------------------------
// RECEIPT-TO-BOOKS TYPES
// ------------------------------------------------------------------------------

export type ExpenseStatus = 
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "NEEDS_CORRECTION"
  | "REIMBURSED";

export interface DuplicateWarning {
  matchedExpenseId: string;
  merchantMatch: boolean;
  amountMatch: boolean;
  dateMatch: boolean;
  confidenceScore: number; // 0-100%
  warningReason: string;
}

export interface ExpenseItem {
  id: string;
  merchantName: string;
  amount: number;
  taxAmount: number;
  transactionDate: string;
  category: "Supplies" | "Catering" | "Venue" | "Decorations" | "Marketing" | "Logistics" | "Other";
  receiptUrl: string;
  rawOcrText?: string;
  submittedBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  submittedAt: string;
  linkedEventId?: string;
  linkedEventTitle?: string;
  linkedFundraiserId?: string;
  budgetCategory: string;
  notes?: string;
  status: ExpenseStatus;
  rejectionReason?: string;
  duplicateWarning?: DuplicateWarning;
  reviewedBy?: string;
  reviewedAt?: string;
  reimbursedAt?: string;
  ledgerEntryId?: string;
}

// ------------------------------------------------------------------------------
// ARCHIVES & BLOGS TYPES
// ------------------------------------------------------------------------------

export type ContentVisibility = "PUBLIC" | "MEMBERS_ONLY" | "INTERNAL";
export type ArticleStatus = "DRAFT" | "UNDER_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

export interface ArticleVersion {
  versionNumber: number;
  title: string;
  content: string;
  savedAt: string;
  authorName: string;
  changeNote?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string; // Markdown or rich text HTML
  coverImage: string;
  author: {
    id: string;
    name: string;
    avatarUrl?: string;
    role: string;
  };
  category: "Stories" | "Event Recap" | "Finance & Budgets" | "Leadership" | "Announcements";
  tags: string[];
  readingTimeMinutes: number;
  visibility: ContentVisibility;
  status: ArticleStatus;
  publishedAt?: string;
  scheduledFor?: string;
  createdAt: string;
  updatedAt: string;
  linkedEventId?: string;
  linkedEventTitle?: string;
  seoTitle?: string;
  seoDescription?: string;
  altText?: string;
  versions: ArticleVersion[];
}

// ------------------------------------------------------------------------------
// CLUB MEMORY & HANDOVER TYPES
// ------------------------------------------------------------------------------

export type HandoverRole = "PRESIDENT" | "TREASURER" | "EVENT_MANAGER" | "SECRETARY";
export type HandoverStatus = "DRAFT" | "READY_FOR_REVIEW" | "SIGNED_OFF" | "COMPLETED";

export interface ChecklistItem {
  id: string;
  category: "Access & Credentials" | "Financial Audit" | "Ongoing Operations" | "Governance Documents";
  title: string;
  description: string;
  isCompleted: boolean;
  completedAt?: string;
  completedBy?: string;
  isRequired: boolean;
}

export interface HistoricalRecord {
  id: string;
  academicYear: string;
  semester: "Fall" | "Spring" | "Summer";
  type: "Event" | "Budget" | "MerchCampaign" | "MeetingMinutes" | "Document";
  title: string;
  summary: string;
  keyMetrics?: Record<string, string | number>;
  sourceUrl?: string;
  createdAt: string;
}

export interface HandoverPackage {
  id: string;
  academicYear: string;
  role: HandoverRole;
  outgoingLeader: {
    id: string;
    name: string;
    email: string;
  };
  incomingLeader: {
    id: string;
    name: string;
    email: string;
  };
  status: HandoverStatus;
  executiveSummary: string;
  checklists: ChecklistItem[];
  historicalRecords: HistoricalRecord[];
  flaggedDiscrepancies: string[];
  suggestedNextSteps: string[];
  outgoingSignedAt?: string;
  incomingAcceptedAt?: string;
  accessRevocationStatus: "PENDING" | "EXECUTED";
  updatedAt: string;
}

// ------------------------------------------------------------------------------
// MERCHANDISE, FUNDRAISING & FINANCIAL LEDGER
// ------------------------------------------------------------------------------

export interface MerchVariant {
  size: "XS" | "S" | "M" | "L" | "XL" | "2XL";
  stockCount: number;
}

export interface MerchItem {
  id: string;
  name: string;
  description: string;
  price: number;
  memberPrice: number;
  imageUrl: string;
  category?: string;
  variants: MerchVariant[];
  totalSold: number;
  inStock: boolean;
  isPreorderOnly?: boolean;
}

export interface VolunteerTask {
  id: string;
  title: string;
  assignedToName?: string;
  dueDate: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
}

export interface FundraiserCampaign {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  raisedAmount: number;
  status: "ACTIVE" | "COMPLETED";
  tasks: VolunteerTask[];
}

export interface LedgerEntry {
  id: string;
  date: string;
  type: "INCOME" | "EXPENSE";
  category: "Membership Dues" | "Ticket Sales" | "Merchandise" | "Fundraiser" | "Volunteer Reimbursement" | "Operations";
  description: string;
  amount: number;
  referenceId?: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  description?: string;
  durationMonths: number;
  price: number | string;
  currency: string;
  isActive: boolean;
  perks?: string;
}

export interface MembershipRecord {
  id: string;
  memberId: string;
  planId: string;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "PENDING_PAYMENT" | "EXPIRED" | "CANCELLED";
  autoRenew: boolean;
  paymentId?: string;
  plan?: MembershipPlan;
}

export interface MemberProfile {
  id: string;
  userId?: string;
  membershipNumber: string;
  fullName: string;
  email: string;
  phone?: string;
  studentId?: string;
  department?: string;
  yearOfStudy?: number;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "GRADUATED";
  joinDate: string;
  memberships?: MembershipRecord[];
}
