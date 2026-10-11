import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { api } from '../../lib/api';
import {
  Compass,
  ShoppingBag,
  HeartHandshake,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
  ChevronDown,
  LogOut,
  UserCheck,
  Award,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Wallet,
  Building2,
  DollarSign,
  FileText,
  KeyRound,
  Calendar,
  Megaphone,
  QrCode,
  Users,
  ListTodo,
  Ticket,
  Package
} from 'lucide-react';
import { NotificationBell } from '../common/NotificationBell';
import { navigateTo } from '../../lib/router';

interface NavItem {
  id: string;
  label: string;
  icon: any;
  badge?: string | number;
  action?: () => void;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const { user, isAuthenticated, activeRole, switchActiveRole, logout } = useAuthStore();
  const {
    activeTab,
    setActiveTab,
    openAuthModal,
    setStudentVerificationOpen,
    setMembershipPlanModalOpen,
    setReceiptUploadOpen,
    eventHeadStats,
    executiveCounts,
    setExecutiveCounts,
  } = useUIStore();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('skyline_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('skyline_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const availableRoles = (
    user?.roles && user.roles.length > 0
      ? user.roles
      : user
      ? [user.role || (user as any)?.primaryRole || 'MEMBER']
      : ['VISITOR']
  ).filter(Boolean);

  const currentRole = activeRole || user?.role || (user as any)?.primaryRole || 'VISITOR';
  const currentRoleDisplay = currentRole.replace('_', ' ');

  // Live badge counts sync for President and Treasurer (cached for 2 minutes to eliminate duplicate roundtrips)
  useEffect(() => {
    if (isAuthenticated && (currentRole === 'PRESIDENT' || currentRole === 'TREASURER')) {
      const now = Date.now();
      const lastSync = Number(sessionStorage.getItem('skyline_counts_synced_at') || '0');
      if (now - lastSync < 1000 * 60 * 2 && Object.keys(executiveCounts || {}).length > 0) {
        return; // Fresh within 2 minutes, avoid duplicate network storm
      }
      sessionStorage.setItem('skyline_counts_synced_at', String(now));

      Promise.all([
        api.get('/verification/pending').catch(() => ({ data: { data: [] } })),
        api.get('/roles/users').catch(() => ({ data: { data: [] } })),
        api.get('/events').catch(() => ({ data: { data: [] } })),
        api.get('/fundraising').catch(() => ({ data: { data: [] } })),
        api.get('/content/announcements').catch(() => ({ data: { data: [] } })),
        api.get('/merchandise/products').catch(() => ({ data: { data: [] } })),
        api.get('/merchandise/orders').catch(() => ({ data: { data: [] } })),
        api.get('/finance/expense-claims').catch(() => ({ data: { data: [] } })),
        api.get('/verification/volunteer/list').catch(() => ({ data: { data: [] } })),
        api.get('/finance/budgets').catch(() => ({ data: { data: [] } })),
        api.get('/finance/sponsors').catch(() => ({ data: { data: [] } })),
        api.get('/finance/transactions').catch(() => ({ data: { data: { manualAdjustments: [] } } })),
      ]).then(([verRes, usersRes, evRes, fundRes, annRes, merchRes, ordRes, expRes, volRes, budRes, spRes, txRes]) => {
        const vers = verRes.data?.data || [];
        const vols = volRes.data?.data || [];
        const pendingCount =
          vers.filter((v: any) => !v.status || v.status === 'PENDING').length +
          vols.filter((v: any) => !v.status || v.status === 'PENDING').length;

        setExecutiveCounts({
          verifications: pendingCount,
          roles: (usersRes.data?.data || []).length,
          events: (evRes.data?.data || []).length,
          fundraising: (fundRes.data?.data || []).length,
          announcements: (annRes.data?.data || []).length,
          merchandise: (merchRes.data?.data || []).length,
          orders: (ordRes.data?.data || []).length,
          expenses: (expRes.data?.data || []).length,
          budgets: (budRes.data?.data || []).length,
          sponsors: (spRes.data?.data || []).length,
          manualIncome: (txRes.data?.data?.manualAdjustments || []).length,
        });
      }).catch(() => {});
    }
  }, [isAuthenticated, currentRole]);

  // Build role-authorized navigation sections
  const getNavSections = (): NavSection[] => {
    if (!isAuthenticated) {
      return [
        {
          title: 'Public Portal',
          items: [
            { id: 'events', label: 'Events & Tickets', icon: Compass },
            { id: 'merch', label: 'Merchandise', icon: ShoppingBag },
            { id: 'fundraising', label: 'Fundraising Causes', icon: HeartHandshake },
            { id: 'announcements-view', label: 'Announcements', icon: Megaphone },
            { id: 'memory', label: 'Club Heritage & Blog', icon: BookOpen },
          ],
        },
      ];
    }

    switch (currentRole) {
      case 'PRESIDENT':
        return [
          {
            title: 'Governance & Operations',
            items: [
              { id: 'dashboard', label: 'Executive Overview', icon: LayoutDashboard },
              {
                id: 'verifications',
                label: 'ID & Volunteers',
                icon: UserCheck,
                badge: executiveCounts.verifications,
              },
              {
                id: 'roles',
                label: 'Roles & Governance',
                icon: KeyRound,
                badge: executiveCounts.roles,
              },
              {
                id: 'events',
                label: 'Events & Heads',
                icon: Calendar,
                badge: executiveCounts.events,
              },
            ],
          },
          {
            title: 'Programs & Ledger',
            items: [
              {
                id: 'fundraising',
                label: 'Fundraising Drives',
                icon: HeartHandshake,
                badge: executiveCounts.fundraising,
              },
              {
                id: 'announcements',
                label: 'Broadcasts',
                icon: Megaphone,
                badge: executiveCounts.announcements,
              },
              {
                id: 'merchandise',
                label: 'Merchandise',
                icon: ShoppingBag,
                badge: executiveCounts.merchandise,
              },
              {
                id: 'orders',
                label: 'Merchandise Orders',
                icon: Package,
                badge: executiveCounts.orders,
              },
              {
                id: 'expenses',
                label: 'Treasury & Claims',
                icon: Receipt,
                badge: executiveCounts.expenses,
              },
              { id: 'memory', label: 'Leadership Handover', icon: BookOpen },
            ],
          },
        ];

      case 'TREASURER':
        return [
          {
            title: 'Treasury & Accounts',
            items: [
              { id: 'dashboard', label: 'Treasury Overview', icon: LayoutDashboard },
              {
                id: 'orders',
                label: 'Merchandise Orders',
                icon: Package,
                badge: executiveCounts.orders,
              },
              {
                id: 'expenses',
                label: 'Receipts & Claims',
                icon: Receipt,
                badge: executiveCounts.expenses,
              },
              {
                id: 'budgets',
                label: 'Budgets',
                icon: Wallet,
                badge: executiveCounts.budgets,
              },
              {
                id: 'sponsors',
                label: 'Sponsors',
                icon: Building2,
                badge: executiveCounts.sponsors,
              },
              {
                id: 'manual-income',
                label: 'Manual Incomes',
                icon: DollarSign,
                badge: executiveCounts.manualIncome,
              },
            ],
          },
          {
            title: 'Audits & Reporting',
            items: [
              {
                id: 'fundraising',
                label: 'Fundraising Revenue',
                icon: HeartHandshake,
                badge: executiveCounts.fundraising,
              },
              { id: 'reports', label: 'Financial Reports', icon: FileText },
              { id: 'memory', label: 'Financial Handover', icon: BookOpen },
            ],
          },
        ];

      case 'EVENT_HEAD':
        return [
          {
            title: 'Event Operations',
            items: [
              {
                id: 'checkin',
                label: 'Attendance & QR Scanner',
                icon: QrCode,
              },
              {
                id: 'details',
                label: 'Event Details & Schedule',
                icon: Calendar,
              },
              {
                id: 'tasks',
                label: 'Volunteer Crew & Duties',
                icon: ListTodo,
                badge:
                  eventHeadStats?.taskCount !== undefined && eventHeadStats.taskCount !== null
                    ? String(eventHeadStats.taskCount)
                    : undefined,
              },
            ],
          },
          {
            title: 'Outreach & Finance',
            items: [
              {
                id: 'fundraising',
                label: 'Fundraising & Invoices',
                icon: HeartHandshake,
              },
              {
                id: 'announcements',
                label: 'Bulletins & Participant Mailer',
                icon: Megaphone,
              },
              {
                id: 'expenses',
                label: 'Expense Claims',
                icon: Receipt,
                badge:
                  eventHeadStats?.claimCount !== undefined &&
                  eventHeadStats.claimCount !== null &&
                  eventHeadStats.claimCount > 0
                    ? String(eventHeadStats.claimCount)
                    : undefined,
              },
            ],
          },
        ];

      case 'MEMBER':
        return [
          {
            title: 'Member Pass Portal',
            items: [
              { id: 'dashboard', label: 'My Member Pass', icon: ShieldCheck },
              { id: 'events', label: 'Events (20% Discount)', icon: Compass },
              { id: 'merch', label: 'Official Merchandise', icon: ShoppingBag },
              { id: 'fundraising', label: 'Community Fundraisers', icon: HeartHandshake },
            ],
          },
          {
            title: 'Participation',
            items: [
              { id: 'announcements-view', label: 'Club Bulletins', icon: Megaphone },
              {
                id: 'submit-expense',
                label: 'Submit Expense Claim',
                icon: Receipt,
                action: () => setReceiptUploadOpen(true),
              },
              { id: 'memory', label: 'Club Heritage & Blog', icon: BookOpen },
            ],
          },
        ];

      case 'VOLUNTEER':
        return [
          {
            title: 'Volunteer Headquarters',
            items: [
              { id: 'dashboard', label: 'Crew Headquarters', icon: HeartHandshake },
              { id: 'tasks', label: 'Assigned Duties', icon: ListTodo },
              { id: 'scanner', label: 'Gate Pass Scanner', icon: QrCode },
            ],
          },
          {
            title: 'Service & Claims',
            items: [
              { id: 'fundraising', label: 'Fundraising Duties', icon: HeartHandshake },
              { id: 'announcements-view', label: 'Crew Circulars', icon: Megaphone },
              {
                id: 'submit-expense',
                label: 'Submit Expense Claim',
                icon: Receipt,
                action: () => setReceiptUploadOpen(true),
              },
            ],
          },
        ];

      case 'BUYER_VISITOR':
      case 'VISITOR':
      default:
        return [
          {
            title: 'Buyer Portal',
            items: [
              { id: 'dashboard', label: 'My Passes & Orders', icon: Ticket },
              { id: 'events', label: 'Public Events', icon: Compass },
              { id: 'merch', label: 'Merchandise Store', icon: ShoppingBag },
              { id: 'fundraising', label: 'Fundraisers', icon: HeartHandshake },
            ],
          },
          {
            title: 'Campus Life',
            items: [
              { id: 'announcements-view', label: 'Announcements', icon: Megaphone },
              { id: 'memory', label: 'Club Stories & Blog', icon: BookOpen },
              ...(!user?.isStudentVerified && user?.studentApplication?.status !== 'APPROVED'
                ? [
                    {
                      id: 'apply-pass',
                      label: 'Apply for Student Pass',
                      icon: UserCheck,
                      action: () => setStudentVerificationOpen(true),
                    },
                  ]
                : []),
            ],
          },
        ];
    }
  };

  const navSections = getNavSections();

  const handleNavClick = (item: NavItem) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
      navigateTo(item.id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* ================= DESKTOP STICKY COLLAPSIBLE SIDEBAR ================= */}
      <aside
        className={`hidden md:flex ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        } h-screen sticky top-0 shrink-0 border-r border-black/10 bg-white flex-col justify-between z-30 select-none transition-[width] duration-300 ease-in-out`}
      >
        {/* Top Header & Scrollable Nav */}
        <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
          {/* Brand Header */}
          {!isCollapsed ? (
            <div className="px-4 pt-5 pb-3 flex items-center justify-between border-b border-black/5 shrink-0">
              <button
                onClick={() => {
                  setActiveTab(isAuthenticated ? 'dashboard' : 'events');
                }}
                className="flex items-center gap-3 text-left group"
              >
                <img
                  src="/Skyline Student Organization System Logo.png"
                  alt="Skyline Logo"
                  className="w-9 h-9 rounded-xl object-contain border border-black/10 shadow-sm transition-transform group-hover:scale-105 shrink-0 bg-white"
                />
                <div className="min-w-0">
                  <span className="font-bold text-base text-black tracking-tight leading-none block">
                    SKYLINE
                  </span>
                  <p className="text-[11px] text-[#555555] font-medium leading-none mt-1">
                    Student Org System
                  </p>
                </div>
              </button>

              {/* Header Right Actions */}
              <div className="flex items-center gap-1">
                <NotificationBell />
                <button
                  onClick={toggleCollapse}
                  title="Collapse sidebar"
                  className="p-1.5 rounded-lg text-[#555555] hover:text-black hover:bg-black/5 transition-colors border border-transparent hover:border-black/10"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center pt-5 pb-3 gap-2.5 border-b border-black/5 shrink-0">
              <button
                onClick={() => {
                  setActiveTab(isAuthenticated ? 'dashboard' : 'events');
                }}
                title="Skyline Student Org"
                className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center border border-black/10 shadow-sm transition-transform hover:scale-105 bg-white"
              >
                <img
                  src="/Skyline Student Organization System Logo.png"
                  alt="Skyline Logo"
                  className="w-full h-full object-contain p-0.5"
                />
              </button>

              <NotificationBell isCollapsed={true} />

              {/* Expand Icon Button */}
              <button
                onClick={toggleCollapse}
                title="Expand sidebar"
                className="p-1.5 rounded-lg text-[#555555] hover:text-black hover:bg-black/5 transition-colors border border-transparent hover:border-black/10"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Navigation Sections */}
          <div className={`py-3 space-y-4 ${isCollapsed ? 'px-2' : 'px-3'}`}>
            {navSections.map((sec, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {!isCollapsed && sec.title && (
                  <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1.5">
                    {sec.title}
                  </p>
                )}

                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isEhCheckin =
                    currentRole === 'EVENT_HEAD' &&
                    item.id === 'checkin' &&
                    (activeTab === 'dashboard' || activeTab === 'scanner' || activeTab === 'attendees');
                  const isActive = activeTab === item.id || isEhCheckin;

                  if (isCollapsed) {
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item)}
                        title={item.label}
                        className={`relative w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-black text-white shadow-sm'
                            : 'text-[#555555] hover:bg-black/5 hover:text-black'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#555555]'}`} />
                        {item.badge !== undefined && item.badge !== null && (
                          <span
                            className={`absolute -top-1 -right-1 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border shadow-2xs ${
                              isActive
                                ? 'bg-white text-black border-black'
                                : 'bg-black text-white border-white'
                            }`}
                          >
                            {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </button>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                        isActive
                          ? 'bg-black text-white shadow-sm'
                          : 'text-[#222222] hover:bg-black/5 hover:text-black'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#555555]'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge !== undefined && item.badge !== null ? (
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full transition-all shrink-0 ${
                            isActive
                              ? 'bg-white text-black shadow-2xs'
                              : 'bg-black/8 text-black group-hover:bg-black/15'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : (
                        isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Student Pass Badge / CTA — only for unverified buyers, visitors and non-executive members */}
          {isAuthenticated && (() => {
            const role = currentRole.toUpperCase();
            const userRoles = (user?.roles || []).map((r: string) => r.toUpperCase());
            const isOrgOfficial = ['PRESIDENT', 'TREASURER', 'EVENT_HEAD', 'VOLUNTEER', 'FACULTY', 'ADMIN'].some(
              (r) => role === r || userRoles.includes(r)
            );
            const isIdVerified = !!(user?.isStudentVerified || user?.studentApplication?.status === 'APPROVED');
            const showPassCta = (role === 'BUYER_VISITOR' || role === 'MEMBER' || role === 'VISITOR') && !isIdVerified;
            if (!showPassCta) return null;
            return (
              <div className={`mt-auto pb-3 ${isCollapsed ? 'px-2 flex justify-center' : 'px-3'}`}>
                {!isIdVerified ? (
                  isCollapsed ? (
                    <button
                      onClick={() => setStudentVerificationOpen(true)}
                      title="Apply for Student Pass (20% member discount)"
                      className="w-10 h-10 rounded-xl bg-yellow-light/25 hover:bg-yellow-light/40 text-black border border-black/10 flex items-center justify-center transition-all"
                    >
                      <UserCheck className="w-4 h-4 text-black" />
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl border border-black/10 bg-[#fafafa] space-y-2">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-black">Student Pass</span>
                      </div>
                      <p className="text-[11px] text-[#555555] leading-relaxed">
                        Verify college enrollment for 20% member pass discounts.
                      </p>
                      <button
                        onClick={() => setStudentVerificationOpen(true)}
                        className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-yellow-light hover:bg-yellow-mid text-black border border-black/15 transition-all text-center block"
                      >
                        Apply for Pass
                      </button>
                    </div>
                  )
                ) : isCollapsed ? (
                  <button
                    onClick={() => setMembershipPlanModalOpen(true)}
                    title="Collegiate Pass Active"
                    className="w-10 h-10 rounded-xl bg-accent/20 hover:bg-accent/30 text-black border border-black/10 flex items-center justify-center transition-all"
                  >
                    <Award className="w-4 h-4 text-black" />
                  </button>
                ) : (
                  <div className="p-3 rounded-xl border border-black/10 bg-[#fafafa] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#555555]">Pass Status</span>
                      <p className="text-xs font-bold text-green-mid flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-mid" />
                        Verified
                      </p>
                    </div>
                    <button
                      onClick={() => setMembershipPlanModalOpen(true)}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-accent/20 hover:bg-accent/30 text-black border border-black/10 transition-colors"
                    >
                      Tiers
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Profile Section (Bottom Fixed) */}
        <div className={`p-3 border-t border-black/10 bg-white shrink-0 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
          {isAuthenticated ? (
            isCollapsed ? (
              <div className="flex flex-col items-center gap-2">
                <div
                  title={`${user?.name} (${currentRoleDisplay})`}
                  className="w-9 h-9 rounded-full bg-accent/20 border border-black/10 flex items-center justify-center font-bold text-xs text-black overflow-hidden cursor-default"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>

                <button
                  onClick={() => logout()}
                  title="Sign Out"
                  className="p-1.5 rounded-lg text-red-mid hover:bg-red-mid/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Role Switcher Pill if multi-role */}
                {availableRoles.length > 1 && (
                  <div className="relative">
                    <button
                      onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg border border-black/10 bg-[#fafafa] hover:bg-black/5 text-[11px] font-semibold text-black transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-mid" />
                        <span className="font-mono uppercase">{currentRoleDisplay}</span>
                      </div>
                      <ChevronDown className="w-3 h-3 text-[#555555]" />
                    </button>

                    {roleDropdownOpen && (
                      <div className="absolute bottom-full left-0 right-0 mb-1 rounded-xl bg-white border border-black/10 shadow-lg py-1 z-50">
                        <div className="px-3 py-1.5 border-b border-black/5 text-[10px] font-bold text-[#555555] uppercase tracking-wider">
                          Switch Role View
                        </div>
                        {availableRoles.map((role) => (
                          <button
                            key={role}
                            onClick={() => {
                              switchActiveRole(role);
                              setRoleDropdownOpen(false);
                              setActiveTab('dashboard');
                            }}
                            className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-black/5 ${
                              activeRole === role ? 'text-black font-bold bg-black/5' : 'text-[#222222]'
                            }`}
                          >
                            <span>{(role || '').replace('_', ' ')}</span>
                            {activeRole === role && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* User Profile Card */}
                <div className="p-2.5 rounded-xl bg-[#fafafa] border border-black/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="w-9 h-9 rounded-full bg-accent/20 border border-black/10 flex items-center justify-center font-bold text-xs text-black shrink-0 overflow-hidden">
                      {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-black truncate leading-tight">
                        {user?.name}
                      </p>
                      <p className="text-[10px] text-[#555555] truncate mt-0.5">
                        {user?.email}
                      </p>
                      <span className="inline-block mt-0.5 text-[9px] font-mono uppercase bg-black/5 px-1.5 py-0.2 rounded border border-black/10 text-black font-semibold">
                        {currentRoleDisplay}
                      </span>
                    </div>
                  </div>

                  {/* Sign Out Button */}
                  <button
                    onClick={() => logout()}
                    title="Sign Out"
                    className="p-1.5 rounded-lg text-red-mid hover:bg-red-mid/10 transition-colors shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          ) : isCollapsed ? (
            <button
              onClick={() => openAuthModal('login')}
              title="Sign In"
              className="w-10 h-10 rounded-xl bg-accent text-black flex items-center justify-center font-bold text-xs border border-black/15 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          ) : (
            <div className="space-y-2 p-1">
              <button
                onClick={() => openAuthModal('login')}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-black bg-[#fafafa] hover:bg-black/5 border border-black/15 transition-all text-center block"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup', 'MEMBER')}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-black bg-accent hover:bg-accent/90 border border-black/15 shadow-sm transition-all text-center block"
              >
                Join Skyline
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ================= MOBILE HEADER & SLIDE-OVER DRAWER ================= */}
      <div className="md:hidden sticky top-0 z-40 w-full border-b border-black/10 bg-white/95 backdrop-blur-sm px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => {
            setActiveTab(isAuthenticated ? 'dashboard' : 'events');
          }}
          className="flex items-center gap-2"
        >
          <img
            src="/Skyline Student Organization System Logo.png"
            alt="Skyline Logo"
            className="w-7 h-7 rounded-lg object-contain border border-black/10 bg-white"
          />
          <span className="font-bold text-sm text-black tracking-tight">SKYLINE</span>
        </button>

        <div className="flex items-center gap-2">
          {isAuthenticated && <NotificationBell />}
          {!isAuthenticated ? (
            <button
              onClick={() => openAuthModal('login')}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-black/15 hover:bg-black/5"
            >
              Sign In
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black text-white"
            >
              Dashboard
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-black/10 text-black hover:bg-black/5"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex">
          <div className="w-72 max-w-[85vw] h-full bg-white border-r border-black/10 flex flex-col animate-fade-in">
            <div className="p-3 flex items-center justify-between border-b border-black/10">
              <div className="flex items-center gap-2">
                <img
                  src="/Skyline Student Organization System Logo.png"
                  alt="Skyline Logo"
                  className="w-7 h-7 rounded-lg object-contain border border-black/10 bg-white"
                />
                <span className="font-bold text-sm text-black">SKYLINE</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg border border-black/10 hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {navSections.map((sec, sIdx) => (
                <div key={sIdx} className="space-y-1">
                  {sec.title && (
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                      {sec.title}
                    </p>
                  )}
                  {sec.items.map((item) => {
                    const Icon = item.icon;
                    const isEhCheckin =
                      currentRole === 'EVENT_HEAD' &&
                      item.id === 'checkin' &&
                      (activeTab === 'dashboard' || activeTab === 'scanner' || activeTab === 'attendees');
                    const isActive = activeTab === item.id || isEhCheckin;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-black text-white shadow-sm'
                            : 'text-[#222222] hover:bg-black/5 hover:text-black'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#555555]'}`} />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge !== undefined && item.badge !== null ? (
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full transition-all shrink-0 ${
                              isActive
                                ? 'bg-white text-black shadow-2xs'
                                : 'bg-black/8 text-black'
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : (
                          isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {isAuthenticated && (() => {
                const role = currentRole.toUpperCase();
                const userRoles = (user?.roles || []).map((r: string) => r.toUpperCase());
                const isOrgOfficial = ['PRESIDENT', 'TREASURER', 'EVENT_HEAD', 'VOLUNTEER', 'FACULTY', 'ADMIN'].some(
                  (r) => role === r || userRoles.includes(r)
                );
                const isIdVerified = !!(user?.isStudentVerified || user?.studentApplication?.status === 'APPROVED');
                const showPassCta = !isOrgOfficial && (role === 'BUYER_VISITOR' || role === 'MEMBER' || role === 'VISITOR') && !isIdVerified;
                if (!showPassCta) return null;
                return (
                  <div className="p-3 rounded-xl border border-black/10 bg-[#fafafa] space-y-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-black" />
                      <span className="text-xs font-bold text-black">Student Pass</span>
                    </div>
                    <p className="text-[11px] text-[#555555]">
                      Verify enrollment for 20% member pass discounts.
                    </p>
                    <button
                      onClick={() => {
                        setStudentVerificationOpen(true);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-yellow-light text-black border border-black/15 text-center block"
                    >
                      Apply for Pass
                    </button>
                  </div>
                );
              })()}
            </div>

            {/* Mobile Drawer Bottom Profile */}
            <div className="p-3 border-t border-black/10 bg-white">
              {isAuthenticated ? (
                <div className="p-2.5 rounded-xl bg-[#fafafa] border border-black/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-8 h-8 rounded-full bg-accent/20 border border-black/10 flex items-center justify-center font-bold text-xs text-black shrink-0">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-black truncate">{user?.name}</p>
                      <p className="text-[10px] text-[#555555] truncate font-mono uppercase">{currentRoleDisplay}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-1.5 rounded-lg text-red-mid hover:bg-red-mid/10"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      openAuthModal('login');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-semibold text-black bg-[#fafafa] border border-black/15"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      openAuthModal('signup', 'MEMBER');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-bold text-black bg-accent border border-black/15"
                  >
                    Join Skyline
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </>
  );
};
