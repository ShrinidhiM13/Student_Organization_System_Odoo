import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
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
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, isAuthenticated, activeRole, switchActiveRole, logout } = useAuthStore();
  const {
    activeTab,
    setActiveTab,
    openAuthModal,
    setStudentVerificationOpen,
    setMembershipPlanModalOpen
  } = useUIStore();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const availableRoles = (user?.roles && user.roles.length > 0
    ? user.roles
    : (user ? [user.role || (user as any)?.primaryRole || 'MEMBER'] : ['VISITOR'])
  ).filter(Boolean);

  type NavTab = 'events' | 'merch' | 'fundraising' | 'announcements' | 'memory' | 'dashboard';

  const navItems: { id: NavTab; label: string; icon: any }[] = [
    { id: 'events', label: 'Events & Tickets', icon: Compass },
    { id: 'merch', label: 'Merchandise', icon: ShoppingBag },
    { id: 'fundraising', label: 'Fundraisers', icon: HeartHandshake },
    { id: 'memory', label: 'Club Memory', icon: BookOpen },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  const handleNavClick = (tabId: NavTab) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const currentRoleDisplay = (activeRole || user?.role || (user as any)?.primaryRole || 'VISITOR')
    .replace('_', ' ');

  // Shared Sidebar Content (used in Desktop sticky bar and Mobile drawer)
  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      {/* Top Brand & Navigation */}
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="px-5 pt-6 pb-2">
          <button
            onClick={() => handleNavClick('events')}
            className="flex items-center gap-3 text-left w-full group"
          >
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white border border-black/10 shadow-sm transition-transform group-hover:scale-102">
              <ShieldCheck className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-black tracking-tight">SKYLINE</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-light/25 text-black border border-black/10">
                  SAC 2026
                </span>
              </div>
              <p className="text-[11px] text-[#555555] font-medium leading-none mt-0.5">
                Student Org System
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Section */}
        <div className="px-3 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-2">
            Main Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-black text-white shadow-sm'
                    : 'text-[#222222] hover:bg-black/5 hover:text-black'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#555555]'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
              </button>
            );
          })}
        </div>

        {/* Student Pass / Membership Callout Card */}
        <div className="px-3">
          {isAuthenticated ? (
            !user?.isStudentVerified ? (
              <div className="p-3.5 rounded-xl border border-black/10 bg-[#fafafa] space-y-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-black" />
                  <span className="text-xs font-bold text-black">Student Pass</span>
                </div>
                <p className="text-[11px] text-[#555555] leading-relaxed">
                  Verify your enrollment for 20% discount on conferences and tickets.
                </p>
                <button
                  onClick={() => {
                    setStudentVerificationOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-yellow-light hover:bg-yellow-mid text-black border border-black/15 transition-all text-center block"
                >
                  Apply for Pass
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-xl border border-black/10 bg-[#fafafa] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#555555]">Pass Status</span>
                  <p className="text-xs font-bold text-green-mid flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-mid" />
                    Verified Member
                  </p>
                </div>
                <button
                  onClick={() => {
                    setMembershipPlanModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-accent/20 hover:bg-accent/30 text-black border border-black/10 transition-colors"
                >
                  Tiers
                </button>
              </div>
            )
          ) : null}
        </div>
      </div>

      {/* Production Standard Profile Section (Bottom) */}
      <div className="p-3 border-t border-black/10 bg-white">
        {isAuthenticated ? (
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
    </div>
  );

  return (
    <>
      {/* ================= DESKTOP STICKY SIDEBAR ================= */}
      <aside className="hidden md:flex w-64 h-screen sticky top-0 shrink-0 border-r border-black/10 bg-white flex-col z-30 select-none">
        {sidebarContent}
      </aside>

      {/* ================= MOBILE HEADER & SLIDE-OVER DRAWER ================= */}
      <div className="md:hidden sticky top-0 z-40 w-full border-b border-black/10 bg-white/95 backdrop-blur-sm px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => handleNavClick('events')}
          className="flex items-center gap-2"
        >
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-black border border-black/10">
            <ShieldCheck className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-sm text-black tracking-tight">SKYLINE</span>
          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-yellow-light/30 border border-black/10">
            SAC 2026
          </span>
        </button>

        <div className="flex items-center gap-2">
          {!isAuthenticated ? (
            <button
              onClick={() => openAuthModal('login')}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-black/15 hover:bg-black/5"
            >
              Sign In
            </button>
          ) : (
            <button
              onClick={() => handleNavClick('dashboard')}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black text-white"
            >
              Dashboard
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-black/10 text-black hover:bg-black/5"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex">
          <div className="w-72 max-w-[80vw] h-full bg-white border-r border-black/10 flex flex-col animate-fade-in">
            <div className="p-3 flex justify-end">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg border border-black/10 hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {sidebarContent}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </>
  );
};
