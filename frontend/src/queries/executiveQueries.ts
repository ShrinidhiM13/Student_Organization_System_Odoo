import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

/**
 * Executive Finance Overview (available balance, total expenses, revenue, deficits)
 */
export function useExecutiveOverviewQuery(enabled = true) {
  return useQuery({
    queryKey: ['executive', 'overview'],
    queryFn: async () => {
      const res = await api.get('/finance/overview');
      return res.data?.data || {};
    },
    enabled,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });
}

/**
 * Pending student ID applications and volunteer applications
 */
export function usePendingVerificationsQuery(enabled = true) {
  return useQuery({
    queryKey: ['executive', 'verifications'],
    queryFn: async () => {
      const [studentRes, volRes] = await Promise.all([
        api.get('/verification/pending').catch(() => ({ data: { data: [] } })),
        api.get('/verification/volunteer/list').catch(() => ({ data: { data: [] } })),
      ]);
      return {
        students: studentRes.data?.data || [],
        volunteers: volRes.data?.data || [],
      };
    },
    enabled,
    staleTime: 1000 * 60 * 1,
  });
}

/**
 * Committee and registered user accounts roster
 */
export function useUsersRosterQuery(enabled = true) {
  return useQuery({
    queryKey: ['executive', 'users'],
    queryFn: async () => {
      const res = await api.get('/roles/users');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 3,
  });
}

/**
 * Immutable Role change audit trail history
 */
export function useRoleHistoryQuery(enabled = true) {
  return useQuery({
    queryKey: ['executive', 'roleHistory'],
    queryFn: async () => {
      const res = await api.get('/roles/history');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 3,
  });
}

/**
 * Collegiate events roster
 */
export function useEventsListQuery(enabled = true) {
  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/events');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Campus fundraising campaigns & drives
 */
export function useFundraisingCampaignsQuery(enabled = true) {
  return useQuery({
    queryKey: ['fundraising'],
    queryFn: async () => {
      const res = await api.get('/fundraising');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 1,
  });
}

/**
 * Broadcast bulletins & announcements
 */
export function useAnnouncementsQuery(enabled = true) {
  return useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const res = await api.get('/content/announcements');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Merchandise catalog items
 */
export function useMerchandiseProductsQuery(enabled = true) {
  return useQuery({
    queryKey: ['merchandise', 'products'],
    queryFn: async () => {
      const res = await api.get('/merchandise/products');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Merchandise orders queue and fulfillment records
 */
export function useMerchandiseOrdersQuery(enabled = true) {
  return useQuery({
    queryKey: ['merchandise', 'orders'],
    queryFn: async () => {
      const res = await api.get('/merchandise/orders');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 1,
  });
}

/**
 * Reimbursement and expense claims submitted to treasury
 */
export function useExpenseClaimsQuery(enabled = true) {
  return useQuery({
    queryKey: ['finance', 'expenseClaims'],
    queryFn: async () => {
      const res = await api.get('/finance/expense-claims');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 1,
  });
}

/**
 * Allocated event and organizational budgets
 */
export function useBudgetsQuery(enabled = true) {
  return useQuery({
    queryKey: ['finance', 'budgets'],
    queryFn: async () => {
      const res = await api.get('/finance/budgets');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * External corporate sponsor partnerships
 */
export function useSponsorsQuery(enabled = true) {
  return useQuery({
    queryKey: ['finance', 'sponsors'],
    queryFn: async () => {
      const res = await api.get('/finance/sponsors');
      return res.data?.data || [];
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Transactions and manual adjustments ledger
 */
export function useTransactionsQuery(enabled = true) {
  return useQuery({
    queryKey: ['finance', 'transactions'],
    queryFn: async () => {
      const res = await api.get('/finance/transactions');
      return res.data?.data || { gatewayTransactions: [], manualAdjustments: [] };
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * President rate limit enforcement status
 */
export function useRateLimitQuery(enabled = true) {
  return useQuery({
    queryKey: ['executive', 'rateLimit'],
    queryFn: async () => {
      const res = await api.get('/roles/rate-limit');
      return res.data?.data || { enabled: true };
    },
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Helper hook to invalidate specific queries after mutations
 */
export function useInvalidateExecutiveQueries() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: ['executive'] }),
    invalidateVerifications: () => queryClient.invalidateQueries({ queryKey: ['executive', 'verifications'] }),
    invalidateUsers: () => queryClient.invalidateQueries({ queryKey: ['executive', 'users'] }),
    invalidateEvents: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
    invalidateFundraising: () => queryClient.invalidateQueries({ queryKey: ['fundraising'] }),
    invalidateMerchandise: () => queryClient.invalidateQueries({ queryKey: ['merchandise'] }),
    invalidateMerchandiseOrders: () => queryClient.invalidateQueries({ queryKey: ['merchandise', 'orders'] }),
    invalidateFinance: () => queryClient.invalidateQueries({ queryKey: ['finance'] }),
    invalidateAnnouncements: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  };
}
