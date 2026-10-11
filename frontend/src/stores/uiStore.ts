import { create } from 'zustand';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface UIState {
  // Navigation active tab (supports dynamic role sections)
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Auth Modal
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup' | 'otp';
  authInitialRole: 'MEMBER' | 'VISITOR' | 'VOLUNTEER';
  openAuthModal: (mode?: 'login' | 'signup' | 'otp', initialRole?: 'MEMBER' | 'VISITOR' | 'VOLUNTEER') => void;
  closeAuthModal: () => void;

  // Modals for Actions
  selectedEventForTickets: any | null;
  setSelectedEventForTickets: (event: any | null) => void;

  selectedEventForVolunteering: any | null;
  setSelectedEventForVolunteering: (event: any | null) => void;

  selectedMerchItem: any | null;
  setSelectedMerchItem: (item: any | null) => void;

  receiptUploadOpen: boolean;
  setReceiptUploadOpen: (open: boolean) => void;

  studentVerificationOpen: boolean;
  setStudentVerificationOpen: (open: boolean) => void;

  membershipPlanModalOpen: boolean;
  setMembershipPlanModalOpen: (open: boolean) => void;

  // Event Head dynamic stats for sidebar
  eventHeadStats?: { taskCount?: number; claimCount?: number };
  setEventHeadStats: (stats: { taskCount?: number; claimCount?: number }) => void;

  // Executive (President & Treasurer) dynamic counts for sidebar badges
  executiveCounts: Record<string, number | undefined>;
  setExecutiveCounts: (counts: Record<string, number | undefined>) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'events',
  setActiveTab: (tab) => set({ activeTab: tab }),

  eventHeadStats: undefined,
  setEventHeadStats: (stats) => set({ eventHeadStats: stats }),

  executiveCounts: {},
  setExecutiveCounts: (counts) =>
    set((state) => ({ executiveCounts: { ...state.executiveCounts, ...counts } })),

  authModalOpen: false,
  authModalMode: 'login',
  authInitialRole: 'MEMBER',
  openAuthModal: (mode = 'login', initialRole = 'MEMBER') =>
    set({ authModalOpen: true, authModalMode: mode, authInitialRole: initialRole }),
  closeAuthModal: () => set({ authModalOpen: false }),

  selectedEventForTickets: null,
  setSelectedEventForTickets: (event) => set({ selectedEventForTickets: event }),

  selectedEventForVolunteering: null,
  setSelectedEventForVolunteering: (event) => set({ selectedEventForVolunteering: event }),

  selectedMerchItem: null,
  setSelectedMerchItem: (item) => set({ selectedMerchItem: item }),

  receiptUploadOpen: false,
  setReceiptUploadOpen: (open) => set({ receiptUploadOpen: open }),

  studentVerificationOpen: false,
  setStudentVerificationOpen: (open) => set({ studentVerificationOpen: open }),

  membershipPlanModalOpen: false,
  setMembershipPlanModalOpen: (open) => set({ membershipPlanModalOpen: open }),

  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4500);
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
