import React from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { useRouterSync } from '../../lib/router';
import { ExecutiveKpiCards } from '../../components/executive/ExecutiveKpiCards';
import { ExecutiveOverviewTab } from '../../components/executive/ExecutiveOverviewTab';
import { VerificationsTab } from '../../components/executive/VerificationsTab';
import { RolesGovernanceTab } from '../../components/executive/RolesGovernanceTab';
import { EventsManagementTab } from '../../components/executive/EventsManagementTab';
import { FundraisingManagementTab } from '../../components/executive/FundraisingManagementTab';
import { AnnouncementsTab } from '../../components/executive/AnnouncementsTab';
import { MerchandiseCatalogTab } from '../../components/executive/MerchandiseCatalogTab';
import { MerchandiseOrdersTab } from '../../components/executive/MerchandiseOrdersTab';
import { TreasuryClaimsTab } from '../../components/executive/TreasuryClaimsTab';

export const ExecutiveDashboard: React.FC = () => {
  const { user, activeRole } = useAuthStore();
  const { activeTab } = useUIStore();

  // Keep URL and browser history synchronized with activeTab
  useRouterSync();

  const isPresident = (user?.role || (user as any)?.primaryRole || activeRole) === 'PRESIDENT';
  const isTreasurer =
    (user?.role || (user as any)?.primaryRole || activeRole) === 'TREASURER' ||
    (user?.roles || []).includes('TREASURER');

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/10 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#74ad00]" />
            <h1 className="text-xl font-bold text-black tracking-tight">Executive Governance Portal</h1>
            <span className="text-[10px] font-mono uppercase bg-[#fafafa] text-black px-2.5 py-0.5 rounded-full border border-black/10 font-semibold">
              {(user?.role || (user as any)?.primaryRole || 'EXECUTIVE').replace('_', ' ')} Term 2025-26
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Presidential &amp; Treasury operational command center with real-time audit ledger.
          </p>
        </div>
      </div>

      {/* KPI Cards & Deficit Alert (Live Cached via TanStack Query) */}
      <ExecutiveKpiCards isPresident={isPresident} />

      {/* Dynamic Tab Router */}
      <main className="transition-opacity duration-150">
        {activeTab === 'dashboard' && <ExecutiveOverviewTab />}

        {activeTab === 'verifications' && isPresident && (
          <VerificationsTab isPresident={isPresident} />
        )}

        {activeTab === 'roles' && isPresident && (
          <RolesGovernanceTab isPresident={isPresident} />
        )}

        {activeTab === 'events' && isPresident && (
          <EventsManagementTab isPresident={isPresident} />
        )}

        {activeTab === 'fundraising' && <FundraisingManagementTab />}

        {activeTab === 'announcements' && isPresident && <AnnouncementsTab />}

        {activeTab === 'merchandise' && isPresident && <MerchandiseCatalogTab />}

        {activeTab === 'orders' && (isPresident || isTreasurer) && <MerchandiseOrdersTab />}

        {activeTab === 'expenses' && <TreasuryClaimsTab initialSubTab="claims" />}

        {activeTab === 'budgets' && <TreasuryClaimsTab initialSubTab="budgets" />}

        {activeTab === 'sponsors' && <TreasuryClaimsTab initialSubTab="sponsors" />}

        {activeTab === 'manual-income' && <TreasuryClaimsTab initialSubTab="manual_income" />}

        {activeTab === 'reports' && <TreasuryClaimsTab initialSubTab="reports" />}

        {/* Fallback to Overview Tab if unknown tab specified */}
        {![
          'dashboard',
          'verifications',
          'roles',
          'events',
          'fundraising',
          'announcements',
          'merchandise',
          'orders',
          'expenses',
          'budgets',
          'sponsors',
          'manual-income',
          'reports',
        ].includes(activeTab) && <ExecutiveOverviewTab />}
      </main>
    </div>
  );
};

export default ExecutiveDashboard;
