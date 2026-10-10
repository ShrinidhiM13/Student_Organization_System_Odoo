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
  Sparkles,
  Award
} from 'lucide-react';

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
    <header className="sticky top-0 z-40 w-full border-b border-campus-border bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => setActiveTab('events')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-campus-blue flex items-center justify-center text-white shadow-sm shadow-campus-blue/25 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-campus-slate tracking-tight font-sans">SKYLINE</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-campus-blue border border-blue-200">
                  SAC 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Student Organization System</p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === 'events'
                  ? 'bg-slate-100 text-campus-blue'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-4 h-4" />
              Events & Tickets
            </button>
            <button
              onClick={() => setActiveTab('merch')}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === 'merch'
                  ? 'bg-slate-100 text-campus-blue'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Merchandise
            </button>
            <button
              onClick={() => setActiveTab('fundraising')}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === 'fundraising'
                  ? 'bg-slate-100 text-campus-blue'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              Fundraisers
            </button>
            <button
              onClick={() => setActiveTab('memory')}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === 'memory'
                  ? 'bg-slate-100 text-campus-blue'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Club Memory
            </button>
          </nav>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* Membership CTA if not a member yet */}
              {!user?.isStudentVerified ? (
                <button
                  onClick={() => setStudentVerificationOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Apply for Student Pass
                </button>
              ) : (
                <button
                  onClick={() => setMembershipPlanModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-campus-blue border border-blue-200 hover:bg-blue-100 transition-colors"
                >
                  <Award className="w-3.5 h-3.5" />
                  Membership Plans
                </button>
              )}

              {/* Role Switcher Pill if multiple roles */}
              <div className="relative">
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono uppercase text-[11px] tracking-wide">
                    {(activeRole || user?.role || (user as any)?.primaryRole || 'VISITOR').replace('_', ' ')}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {roleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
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
                        className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-slate-50 ${
                          activeRole === role ? 'text-campus-blue font-bold bg-blue-50/50' : 'text-slate-700'
                        }`}
                      >
                        <span>{(role || '').replace('_', ' ')}</span>
                        {activeRole === role && <span className="w-1.5 h-1.5 rounded-full bg-campus-blue" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dashboard Direct Button */}
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-campus-blue text-white shadow-sm shadow-campus-blue/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </button>

              {/* User Avatar Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-xs text-slate-700 hover:ring-2 hover:ring-campus-blue transition-all overflow-hidden"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-[10px] font-mono uppercase bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                          {user?.role || (user as any)?.primaryRole || 'MEMBER'}
                        </span>
                        {user?.isStudentVerified && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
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
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                        My Dashboard
                      </button>
                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-500" />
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
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup', 'MEMBER')}
                className="px-4 py-2 text-xs font-bold text-white bg-campus-blue hover:bg-campus-blue-hover rounded-full shadow-sm shadow-campus-blue/20 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Join Skyline
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
