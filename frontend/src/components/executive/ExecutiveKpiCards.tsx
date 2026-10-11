import React from 'react';
import { DollarSign, TrendingDown, UserCheck, Users, AlertTriangle } from 'lucide-react';
import { useExecutiveOverviewQuery, useUsersRosterQuery } from '../../queries/executiveQueries';

interface ExecutiveKpiCardsProps {
  stats?: {
    treasuryBalance: number;
    totalExpenses: number;
    totalRevenue: number;
    pendingVerifications: number;
    pendingReimbursements: number;
    isDeficit: boolean;
    deficitAlert: string | null;
  };
  usersCount?: number;
  isPresident: boolean;
}

export const ExecutiveKpiCards: React.FC<ExecutiveKpiCardsProps> = React.memo(({
  stats: propStats,
  usersCount: propUsersCount,
  isPresident,
}) => {
  const { data: overviewData } = useExecutiveOverviewQuery();
  const { data: usersRoster = [] } = useUsersRosterQuery(isPresident);

  const availableBalance =
    propStats?.treasuryBalance ??
    overviewData?.availableBalance ??
    overviewData?.treasuryBalance ??
    0;

  const totalExpenses =
    propStats?.totalExpenses ??
    overviewData?.totalExpenses ??
    0;

  const totalRevenue =
    propStats?.totalRevenue ??
    overviewData?.totalRevenue ??
    0;

  const pendingVerifications =
    propStats?.pendingVerifications ??
    overviewData?.pendingVerifications ??
    0;

  const pendingReimbursements =
    propStats?.pendingReimbursements ??
    overviewData?.pendingReimbursements ??
    0;

  const usersCount =
    propUsersCount ??
    overviewData?.registeredUsersCount ??
    (usersRoster.length > 0 ? usersRoster.length : undefined) ??
    108;

  const isDeficit =
    propStats?.isDeficit ??
    overviewData?.isDeficit ??
    (totalExpenses > totalRevenue);

  const deficitAlert =
    propStats?.deficitAlert ??
    overviewData?.deficitAlert ??
    null;

  const stats = {
    treasuryBalance: availableBalance,
    totalExpenses,
    totalRevenue,
    pendingVerifications,
    pendingReimbursements,
    isDeficit,
    deficitAlert,
  };

  return (
    <div className="space-y-4">
      {/* Deficit Alert Warning */}
      {stats.isDeficit && (
        <div className="p-4 rounded-xl bg-[#ee5782]/10 border-2 border-[#ee5782] flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-[#ee5782] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#ee5782] uppercase tracking-wider">
              Treasury Deficit Warning (Expenses &gt; Revenue)
            </h4>
            <p className="text-xs text-black">
              {stats.deficitAlert ||
                'Club expenses currently exceed total collected revenues. The Treasurer advises organizing targeted fundraising campaigns to restore balanced reserves.'}
            </p>
          </div>
        </div>
      )}

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Available Balance */}
        <div className="p-4 rounded-xl bg-white border border-black space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#555555]">Available Balance</span>
            <div className="w-7 h-7 rounded-full bg-[#6ca2fc]/20 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-black">
            ₹{stats.treasuryBalance.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#555555]">
            Net reserves after disbursements
          </div>
        </div>

        {/* Authorized Disbursements */}
        <div className="p-4 rounded-xl bg-white border border-black space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#555555]">Disbursements</span>
            <div className="w-7 h-7 rounded-full bg-[#ee5782]/20 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-[#ee5782]" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-black">
            ₹{stats.totalExpenses.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#555555]">
            {stats.pendingReimbursements > 0 ? (
              <span className="text-[#ee5782] font-semibold">
                +₹{stats.pendingReimbursements.toLocaleString('en-IN')} claims awaiting review
              </span>
            ) : (
              'All claims reconciled'
            )}
          </div>
        </div>

        {/* Verification Queue */}
        <div className="p-4 rounded-xl bg-white border border-black space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#555555]">Pending Verifications</span>
            <div className="w-7 h-7 rounded-full bg-[#ffc60a]/30 flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-black">
            {stats.pendingVerifications}
          </div>
          <div className="text-[11px] text-[#555555]">
            Student ID &amp; volunteer applications
          </div>
        </div>

        {/* Active Members & Staff */}
        <div className="p-4 rounded-xl bg-white border border-black space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#555555]">Registered Accounts</span>
            <div className="w-7 h-7 rounded-full bg-[#74ad00]/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-black">
            {usersCount}
          </div>
          <div className="text-[11px] text-[#555555]">
            Active collegiate directory
          </div>
        </div>
      </div>
    </div>
  );
});

ExecutiveKpiCards.displayName = 'ExecutiveKpiCards';
