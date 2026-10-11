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
  Award
} from 'lucide-react';
import { NotificationBell } from '../common/NotificationBell';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, activeRole, switchActiveRole, logout } = useAuthStore();
  const { activeTab, setActiveTab, openAuthModal, setStudentVerificationOpen, setMembershipPlanModalOpen } = useUIStore();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const availableRoles = (user?.roles && user.roles.length > 0
    ? user.roles
    : (user ? [user.role || (user as any)?.primaryRole || 'MEMBER'] : ['VISITOR'])
  ).filter(Boolean);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/10 bg-white/95 backdrop-blur-sm">
      <div className="max-w-[1140px] mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => setActiveTab('events')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white border border-black/10 shadow-sm transition-transform">
              <ShieldCheck className="w-5 h-5 text-black" />
            </div>
              <div>
                <span className="font-bold text-lg text-black tracking-tight">SKYLINE</span>
                <p className="text-[11px] text-[#555555] font-medium">Student Organization System</p>
              </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                activeTab === 'events'
                  ? 'bg-black text-white border-black'
                  : 'text-[#222222] border-transparent hover:border-black/10 hover:bg-black/5'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Events & Tickets
            </button>
            <button
              onClick={() => setActiveTab('merch')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                activeTab === 'merch'
                  ? 'bg-black text-white border-black'
                  : 'text-[#222222] border-transparent hover:border-black/10 hover:bg-black/5'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Merchandise
            </button>
            <button
              onClick={() => setActiveTab('fundraising')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                activeTab === 'fundraising'
                  ? 'bg-black text-white border-black'
                  : 'text-[#222222] border-transparent hover:border-black/10 hover:bg-black/5'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              Fundraisers
            </button>
            <button
              onClick={() => setActiveTab('memory')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                activeTab === 'memory'
                  ? 'bg-black text-white border-black'
                  : 'text-[#222222] border-transparent hover:border-black/10 hover:bg-black/5'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Club Memory
            </button>
          </nav>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* Student Pass CTA — shown strictly for unverified students/visitors where needed */}
              {(() => {
                const currentRoleUpper = (activeRole || user?.role || (user as any)?.primaryRole || 'VISITOR').toUpperCase();
                const userRolesUpper = (user?.roles || []).map((r: string) => r.toUpperCase());

                // Completely exclude any executive, staff, or organization leadership roles
                const isOrgOfficial = [
                  'PRESIDENT',
                  'TREASURER',
                  'EVENT_HEAD',
                  'VOLUNTEER',
                  'FACULTY',
                  'ADMIN'
                ].some((r) => currentRoleUpper === r || userRolesUpper.includes(r));

                if (isOrgOfficial) return null;

                // Show only where there is need: unverified students or visitors
                const isIdVerified = !!(user?.isStudentVerified || user?.studentApplication?.status === 'APPROVED');
                if (isIdVerified) return null;

                const needsPass = (currentRoleUpper === 'BUYER_VISITOR' || currentRoleUpper === 'VISITOR' || currentRoleUpper === 'MEMBER') && !isIdVerified;
                if (!needsPass) return null;

                return (
                  <button
                    onClick={() => setStudentVerificationOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-yellow-light/20 text-black border border-black/15 hover:bg-yellow-light/30 transition-colors"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-black" />
                    Apply for Student Pass
                  </button>
                );
              })()}

              {/* Role Switcher Pill if multiple roles */}
              <div className="relative">
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/15 bg-white text-xs font-semibold text-black hover:border-black/30 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-green-mid" />
                  <span className="font-mono uppercase text-[11px] tracking-wide">
                    {(activeRole || user?.role || (user as any)?.primaryRole || 'VISITOR').replace('_', ' ')}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#555555]" />
                </button>

                {roleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-black/10 shadow-lg py-1 z-50">
                    <div className="px-3 py-2 border-b border-black/5 text-[11px] font-semibold text-[#555555] uppercase tracking-wider">
                      Switch Active Role View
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

              {/* Dashboard Direct Button */}
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                  activeTab === 'dashboard'
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-black/15 hover:border-black/30'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </button>

              {/* Notification Bell */}
              <NotificationBell />

              {/* User Avatar Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="w-9 h-9 rounded-full bg-[#fafafa] border border-black/15 flex items-center justify-center font-bold text-xs text-black hover:border-black/40 transition-all overflow-hidden"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-black/10 shadow-lg py-2 z-50">
                    <div className="px-4 py-2 border-b border-black/5">
                      <p className="text-xs font-bold text-black truncate">{user?.name}</p>
                      <p className="text-[11px] text-[#555555] truncate">{user?.email}</p>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-[10px] font-mono uppercase bg-black/5 px-1.5 py-0.5 rounded-full text-black border border-black/10">
                          {user?.role || (user as any)?.primaryRole || 'MEMBER'}
                        </span>
                        {user?.isStudentVerified && (
                          <span className="text-[10px] bg-green-mid/10 text-green-mid border border-green-mid/20 px-1.5 py-0.5 rounded-full font-medium">
                            Verified Student
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setActiveTab('dashboard');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-[#222222] hover:bg-black/5 flex items-center gap-2"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#555555]" />
                        My Dashboard
                      </button>
                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-mid hover:bg-red-mid/5 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5 text-red-mid" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 text-xs font-semibold text-black hover:bg-black/5 rounded-full transition-colors border border-transparent hover:border-black/10"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup', 'MEMBER')}
                className="px-4 py-2 text-xs font-bold text-black bg-accent hover:bg-accent/90 rounded-full border border-black/15 shadow-sm transition-all flex items-center gap-1.5"
              >
                Join Skyline
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
