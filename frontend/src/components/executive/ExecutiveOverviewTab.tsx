import React from 'react';
import {
  ShieldCheck,
  PlusCircle,
  Megaphone,
  ShoppingBag,
  HeartHandshake,
  Wallet,
  Building2,
  DollarSign,
  UserCheck,
  KeyRound,
  Calendar,
  Receipt,
  Package,
  FileText,
  ChevronRight,
} from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { navigateTo } from '../../lib/router';
import { useExecutiveOverviewQuery } from '../../queries/executiveQueries';

interface ExecutiveOverviewTabProps {
  isPresident?: boolean;
  stats?: {
    pendingVerifications?: number;
  };
  usersCount?: number;
  eventsCount?: number;
  fundraisingCount?: number;
  expenseClaimsCount?: number;
  pendingExpenseClaimsCount?: number;
  announcementsCount?: number;
  merchProductsCount?: number;
  ordersCount?: number;
  budgetsCount?: number;
  setActiveTab?: (tab: string) => void;
  openCreateEventModal?: () => void;
  openAnnouncementModal?: () => void;
  openCreateMerchModal?: () => void;
  openCreateFundraiserModal?: () => void;
  openBudgetModal?: () => void;
  openSponsorModal?: () => void;
  openManualIncomeModal?: () => void;
}

export const ExecutiveOverviewTab: React.FC<ExecutiveOverviewTabProps> = React.memo(({
  isPresident: propIsPresident,
  stats: propStats,
  usersCount: propUsersCount,
  eventsCount: propEventsCount,
  fundraisingCount: propFundraisingCount,
  expenseClaimsCount: propExpenseClaimsCount,
  pendingExpenseClaimsCount: propPendingExpenseClaimsCount,
  announcementsCount: propAnnouncementsCount,
  merchProductsCount: propMerchProductsCount,
  ordersCount: propOrdersCount,
  budgetsCount: propBudgetsCount,
  setActiveTab: propSetActiveTab,
  openCreateEventModal: propOpenCreateEventModal,
  openAnnouncementModal: propOpenAnnouncementModal,
  openCreateMerchModal: propOpenCreateMerchModal,
  openCreateFundraiserModal: propOpenCreateFundraiserModal,
  openBudgetModal: propOpenBudgetModal,
  openSponsorModal: propOpenSponsorModal,
  openManualIncomeModal: propOpenManualIncomeModal,
}) => {
  const { user, activeRole } = useAuthStore();
  const { executiveCounts, setActiveTab: storeSetActiveTab } = useUIStore();
  const { data: overviewData } = useExecutiveOverviewQuery();

  const isPresident =
    propIsPresident ??
    ((user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT');

  const counts = executiveCounts || {};
  const stats = propStats || {
    pendingVerifications: overviewData?.pendingVerifications ?? counts.verifications ?? 0,
  };
  const usersCount = propUsersCount ?? overviewData?.registeredUsersCount ?? counts.roles ?? 108;
  const eventsCount = propEventsCount ?? (counts.events || 0);
  const fundraisingCount = propFundraisingCount ?? (counts.fundraising || 0);
  const expenseClaimsCount = propExpenseClaimsCount ?? (counts.expenses || 0);
  const pendingExpenseClaimsCount = propPendingExpenseClaimsCount ?? (counts.expenses || 0);
  const announcementsCount = propAnnouncementsCount ?? (counts.announcements || 0);
  const merchProductsCount = propMerchProductsCount ?? (counts.merchandise || 0);
  const ordersCount = propOrdersCount ?? (counts.orders || 0);
  const budgetsCount = propBudgetsCount ?? (counts.budgets || 0);

  const setActiveTab = propSetActiveTab || ((tab: string) => {
    storeSetActiveTab(tab);
    navigateTo(tab);
  });

  const openCreateEventModal = propOpenCreateEventModal || (() => { setActiveTab('events'); });
  const openAnnouncementModal = propOpenAnnouncementModal || (() => { setActiveTab('announcements'); });
  const openCreateMerchModal = propOpenCreateMerchModal || (() => { setActiveTab('merchandise'); });
  const openCreateFundraiserModal = propOpenCreateFundraiserModal || (() => { setActiveTab('fundraising'); });
  const openBudgetModal = propOpenBudgetModal || (() => { setActiveTab('budgets'); });
  const openSponsorModal = propOpenSponsorModal || (() => { setActiveTab('sponsors'); });
  const openManualIncomeModal = propOpenManualIncomeModal || (() => { setActiveTab('manual-income'); });
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-white border border-black space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-black" />
              {isPresident ? 'Presidential Operations Command' : 'Treasury Financial Control Center'}
            </h3>
            <p className="text-xs text-[#555555] mt-0.5">
              {isPresident
                ? 'Oversee university ID approvals, committee roles, and collegiate event agendas.'
                : 'Monitor treasury cashflow, review receipt submissions, and track allocated budgets.'}
            </p>
          </div>

          {/* Quick Launch Actions */}
          <div className="flex flex-wrap gap-2">
            {isPresident ? (
              <>
                <button
                  onClick={openCreateEventModal}
                  className="py-1.5 px-3 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  + Publish Event
                </button>
                <button
                  onClick={openAnnouncementModal}
                  className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  Broadcast
                </button>
                <button
                  onClick={openCreateMerchModal}
                  className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  + Add Merch
                </button>
                <button
                  onClick={openCreateFundraiserModal}
                  className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <HeartHandshake className="w-3.5 h-3.5" />
                  + Fundraiser Drive
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={openBudgetModal}
                  className="py-1.5 px-3 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  + Allocate Budget
                </button>
                <button
                  onClick={openSponsorModal}
                  className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  + Add Sponsor
                </button>
                <button
                  onClick={openManualIncomeModal}
                  className="py-1.5 px-3 rounded-full border border-black bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  + Record Income
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick Action Navigation Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {isPresident ? (
            <>
              <div
                onClick={() => setActiveTab('verifications')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-black" />
                    ID &amp; Volunteer Queue
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                    {stats.pendingVerifications} Pending
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Review student college cards and approve volunteer crew applications.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Open Queue <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('roles')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-black" />
                    Committee Roles &amp; Governance
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {usersCount} Accounts
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Assign executive mandates, reset passwords, and track immutable audit logs.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Roster <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('events')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-black" />
                    Events &amp; Head Appointments
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {eventsCount} Active
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Configure ticket capacities, member discounts, and appoint Event Heads.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Events <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('fundraising')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4 text-black" />
                    Fundraising Drives &amp; Teams
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {fundraisingCount} Drives
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Create fundraising initiatives, appoint Team Heads, assign member crews, and track live collections.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Fundraisers <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('expenses')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-black" />
                    Treasury Ledger &amp; Claims
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ffc60a]/30 text-black">
                    {expenseClaimsCount} Filed
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Dual-authorization disbursements. President personal claim filing.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Inspect Claims <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('announcements')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-black" />
                    Broadcasts &amp; Bulk SMTP
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {announcementsCount} Bulletins
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Publish announcements and send direct bulk emails to attendees.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Draft Broadcast <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('merchandise')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-black" />
                    Merchandise Store Catalog
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {merchProductsCount} Products
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Manage campus apparel inventory and toggle Members-Only exclusivity.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Merch <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('orders')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-black" />
                    Merchandise Orders
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {ordersCount} Orders
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Process campus merchandise sales, update fulfillment status, and mark pickups.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Orders <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                onClick={() => setActiveTab('orders')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-black" />
                    Merchandise Orders
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {ordersCount} Orders
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Review paid merchandise orders, verify treasury receipts, and track collection.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Manage Orders <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('expenses')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-black" />
                    Receipt-to-Books Claims
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ffc60a]/30 text-black">
                    {pendingExpenseClaimsCount} Pending
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Review submitted expense receipts, check duplicate claims, authorize disbursements.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Process Claims <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('budgets')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-black" />
                    Activity Budget Limits
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    {budgetsCount} Budgets
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Allocate event spending caps and track actual burn against authorized limits.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Inspect Budgets <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('sponsors')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-black" />
                    Sponsor Receipts
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#74ad00]/30 text-black">
                    Receipts
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Issue numbered receipts for corporate sponsors and partnership agreements.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  View Sponsors <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('manual-income')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-black" />
                    Offline &amp; Internal Incomes
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    Ledger
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Log bake sales, cash donations, and on-campus internal selling revenue.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  View Incomes <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('reports')}
                className="p-4 rounded-xl border border-black bg-slate-50 hover:bg-white hover:shadow-card cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-black" />
                    Financial Reports &amp; Audit
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-black">
                    Immutable
                  </span>
                </div>
                <p className="text-[11px] text-[#555555]">
                  Export semester income/expense statements, deficit analysis, and audit trails.
                </p>
                <div className="text-[11px] font-bold text-black flex items-center gap-1 pt-1">
                  Generate Reports <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

ExecutiveOverviewTab.displayName = 'ExecutiveOverviewTab';
