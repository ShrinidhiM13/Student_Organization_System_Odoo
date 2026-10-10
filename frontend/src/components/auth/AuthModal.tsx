import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { api } from '../../lib/api';
import {
  X,
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  RotateCw,
  Award,
  ShoppingBag,
  HandHeart,
  KeyRound
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, authInitialRole, closeAuthModal, openAuthModal, addToast, setActiveTab } = useUIStore();
  const { setAuth } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'signup' | 'otp'>(authModalMode || 'login');
  const [selectedRole, setSelectedRole] = useState<'MEMBER' | 'VISITOR' | 'VOLUNTEER'>(authInitialRole || 'MEMBER');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token } = res.data.data;
      setAuth(user, token);
const displayRole = (user.role || user.primaryRole || 'MEMBER').replace('_', ' ');
      addToast({
        type: 'success',
        title: 'Welcome back!',
        message: `Logged in as ${user.name} (${displayRole})`,
      });
      closeAuthModal();
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error('[Auth Error]:', err);
      setError(err.response?.data?.message || err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Quick Seeded Account One-Click Login
  const handleQuickSeedLogin = async (seedEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: seedEmail,
        password: 'Password@123',
      });
      const { user, token } = res.data.data;
      setAuth(user, token);
const displayRole = (user.role || user.primaryRole || 'MEMBER').replace('_', ' ');
      addToast({
        type: 'success',
        title: 'Seeded Account Authenticated',
        message: `Logged in as ${user.name} [${displayRole}]`,
      });
      closeAuthModal();
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error('[Quick Auth Error]:', err);
      setError(err.response?.data?.message || err.message || 'Login failed with seeded credentials');
    } finally {
      setLoading(false);
    }
  };

  // Handle Signup (Submit & Request OTP)
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/signup', {
        name,
        email,
        password,
        role: selectedRole,
      });

      addToast({
        type: 'info',
        title: 'Verification Code Sent',
        message: `A 6-digit OTP has been sent to ${email}.`,
      });
      setMode('otp');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/verify-otp', {
        email,
        code: otp,
      });

      const { user, token } = res.data.data;
      setAuth(user, token);
      addToast({
        type: 'success',
        title: 'Account Activated!',
        message: `Welcome to Skyline, ${user.name}.`,
      });
      closeAuthModal();
      setActiveTab('dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    setResendingOtp(true);
    setError(null);
    try {
      await api.post('/auth/resend-otp', { email });
      addToast({
        type: 'info',
        title: 'OTP Resent',
        message: 'A fresh verification code has been dispatched.',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not resend OTP');
    } finally {
      setResendingOtp(false);
    }
  };

  // Google OAuth Direct Simulation
  const handleGoogleOAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/google', {
        email: email || 'student.google@skylineorg.edu',
        name: name || 'Google Verified Student',
        googleId: 'goog_' + Math.random().toString(36).substring(2, 10),
        role: selectedRole,
      });

      const { user, token } = res.data.data;
      setAuth(user, token);
      addToast({
        type: 'success',
        title: 'Google Sign-In Successful',
        message: `Signed in as ${user.name}.`,
      });
      closeAuthModal();
      setActiveTab('dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Google OAuth failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden">
        {/* Header Banner */}
        <div className="px-6 py-5 border-b border-campus-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-campus-blue text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-campus-slate">
                {mode === 'login' && 'Sign in to Skyline'}
                {mode === 'signup' && 'Join Skyline Collegiate Community'}
                {mode === 'otp' && 'Verify Your Email'}
              </h3>
              <p className="text-xs text-slate-500">
                {mode === 'login' && 'Access events, tickets, and executive management'}
                {mode === 'signup' && 'Select your participation role to get started'}
                {mode === 'otp' && `Enter the 6-digit code sent to ${email}`}
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
            <X className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-6">
          {/* ===================== LOGIN FORM ===================== */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skylineorg.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue focus:ring-1 focus:ring-campus-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue focus:ring-1 focus:ring-campus-blue"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                Sign In
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-slate-400 font-bold bg-white px-3">
                  Or continue with
                </div>
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleOAuth}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Continue with Google (Bypasses OTP)
              </button>

              {/* Seed Role Quick Login Drawer */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-campus-blue" />
                  Seed Accounts Fast Switch:
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('shrinidhimfreefire@gmail.com')}
                    className="p-1.5 text-left rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-campus-blue font-medium"
                  >
                    👑 President (Shrinidhi)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('anishbarke9741@gmail.com')}
                    className="p-1.5 text-left rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-campus-blue font-medium"
                  >
                    💰 Treasurer (Anish B.)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('shrinidhim9168@gmail.com')}
                    className="p-1.5 text-left rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-campus-blue font-medium"
                  >
                    🎯 Event Head (Shrinidhi 2)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('anishsdmcbm@gmail.com')}
                    className="p-1.5 text-left rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-campus-blue font-medium"
                  >
                    🎓 Member (Anish SDM)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('arkatva.in@gmail.com')}
                    className="col-span-2 p-1.5 text-left rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-campus-blue font-medium"
                  >
                    🤝 Volunteer (Arkatva)
                  </button>
                </div>
              </div>

              <div className="text-center pt-2">
                <span className="text-xs text-slate-500">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-xs font-bold text-campus-blue hover:underline"
                >
                  Join Skyline
                </button>
              </div>
            </form>
          )}

          {/* ===================== SIGNUP FORM ===================== */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              {/* 3 Radio-Button Choices Required by Specification */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Select Your Participation Category:
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {/* Choice 1: Organization Member */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedRole === 'MEMBER'
                        ? 'border-campus-blue bg-blue-50/60 ring-1 ring-campus-blue'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="MEMBER"
                      checked={selectedRole === 'MEMBER'}
                      onChange={() => setSelectedRole('MEMBER')}
                      className="mt-1 text-campus-blue focus:ring-campus-blue"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-campus-blue" />
                        <span className="text-xs font-bold text-slate-900">Organization Member</span>
                        <span className="text-[10px] bg-blue-100 text-campus-blue px-1.5 py-0.2 rounded font-semibold">
                          Paid Pass & Perks
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        A student applying for organizational membership with 20% ticket discounts, voting rights, and exclusive member-only summits.
                      </p>
                    </div>
                  </label>

                  {/* Choice 2: Ticket / Merchandise Buyer */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedRole === 'VISITOR'
                        ? 'border-campus-blue bg-blue-50/60 ring-1 ring-campus-blue'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="VISITOR"
                      checked={selectedRole === 'VISITOR'}
                      onChange={() => setSelectedRole('VISITOR')}
                      className="mt-1 text-campus-blue focus:ring-campus-blue"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-bold text-slate-900">Ticket / Merchandise Buyer</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                          General Public
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        General-user category for purchasing tickets to public campus conferences, gala events, and collegiate apparel without membership fees.
                      </p>
                    </div>
                  </label>

                  {/* Choice 3: Volunteer */}
                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedRole === 'VOLUNTEER'
                        ? 'border-campus-blue bg-blue-50/60 ring-1 ring-campus-blue'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="VOLUNTEER"
                      checked={selectedRole === 'VOLUNTEER'}
                      onChange={() => setSelectedRole('VOLUNTEER')}
                      className="mt-1 text-campus-blue focus:ring-campus-blue"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <HandHeart className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-bold text-slate-900">Volunteer</span>
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                          Event Crew
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Apply to join event organizing crews, logistics, stage coordination, and check-in desks with verified certificate recognition.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Personal Details */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skylineorg.edu"
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Create Account & Send Verification OTP
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-slate-500">Already registered? </span>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-xs font-bold text-campus-blue hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* ===================== OTP VERIFICATION FORM ===================== */}
          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-center">
                <Clock className="w-8 h-8 text-campus-blue mx-auto mb-2 animate-bounce" />
                <h4 className="text-sm font-bold text-slate-900">Enter 6-Digit Email Code</h4>
                <p className="text-xs text-slate-600 mt-1">
                  We sent a six-digit verification code to <span className="font-semibold text-slate-900">{email}</span>.
                  The code expires in 10 minutes.
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.trim())}
                  placeholder="1 2 3 4 5 6"
                  className="w-full py-3 text-center text-2xl font-mono tracking-widest font-bold rounded-xl border-2 border-slate-300 focus:border-campus-blue focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-2.5 px-4 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Verify Email & Complete Registration
              </button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-slate-500 hover:text-slate-700"
                >
                  ← Edit Email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendingOtp}
                  className="font-bold text-campus-blue hover:underline flex items-center gap-1 disabled:opacity-50"
                >
                  {resendingOtp && <RotateCw className="w-3 h-3 animate-spin" />}
                  Resend OTP Code
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
