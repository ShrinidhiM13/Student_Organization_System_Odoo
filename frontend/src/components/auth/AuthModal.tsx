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
  KeyRound,
  DollarSign,
  Calendar,
  UserCheck,
  ArrowLeft
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, authInitialRole, closeAuthModal, openAuthModal, addToast, setActiveTab } = useUIStore();
  const { setAuth } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'signup' | 'otp' | 'forgot' | 'reset'>(authModalMode || 'login');
  const [selectedRole, setSelectedRole] = useState<'MEMBER' | 'VISITOR' | 'VOLUNTEER'>(authInitialRole || 'MEMBER');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Password Reset Fields
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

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

  // Quick Seeded Account One-Click Login (Clean UI without emojis)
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

  // Handle Signup
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const targetRole = selectedRole === 'VISITOR' ? 'BUYER_VISITOR' : selectedRole;
      const res = await api.post('/auth/signup', {
        name,
        email,
        password,
        confirmPassword,
        userType: targetRole,
        role: targetRole,
      });

      if (res.data?.data?.otp) {
        console.log('[Skyline OTP]:', res.data.data.otp);
      }

      addToast({
        type: 'info',
        title: 'Verification Code Sent',
        message: `A 6-digit OTP has been sent to ${email}.`,
      });
      setMode('otp');
    } catch (err: any) {
      console.error('[Signup Error]:', err);
      setError(err.response?.data?.message || err.message || 'Signup failed');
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
        type: 'SIGNUP',
      });

      const { user, token } = res.data.data;
      setAuth(user, token);
      addToast({
        type: 'success',
        title: 'Account Verified!',
        message: 'Welcome to Skyline Student Organization.',
      });
      closeAuthModal();
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error('[Verify OTP Error]:', err);
      setError(err.response?.data?.message || err.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  // Resend Signup OTP
  const handleResendOtp = async () => {
    setResendingOtp(true);
    setError(null);
    try {
      const res = await api.post('/auth/resend-otp', { email, type: 'SIGNUP' });
      if (res.data?.data?.otp) {
        console.log('[Resent Skyline OTP]:', res.data.data.otp);
      }
      addToast({
        type: 'info',
        title: 'New Code Dispatched',
        message: 'A fresh 6-digit code has been sent to your email.',
      });
    } catch (err: any) {
      console.error('[Resend OTP Error]:', err);
      setError(err.response?.data?.message || err.message || 'Could not resend OTP');
    } finally {
      setResendingOtp(false);
    }
  };

  // Handle Request Forgot Password OTP
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
      addToast({
        type: 'info',
        title: 'Reset Code Sent',
        message: `A 6-digit password reset OTP has been emailed to ${email}.`,
      });
      setMode('reset');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to dispatch password reset code');
    } finally {
      setLoading(false);
    }
  };

  // Handle Reset Password with OTP
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email,
        code: resetCode,
        password: newPassword,
        confirmPassword: confirmNewPassword,
      });

      addToast({
        type: 'success',
        title: 'Password Updated',
        message: 'Your password has been successfully reset. Please sign in.',
      });
      setPassword('');
      setMode('login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not reset password. Check your OTP code.');
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth
  const handleGoogleOAuth = () => {
    api
      .get('/auth/google/url')
      .then((res: any) => {
        if (res.data?.data?.url) {
          window.location.href = res.data.data.url;
        }
      })
      .catch(() => {
        setError('Google sign-in is currently undergoing campus authorization.');
      });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white rounded-2xl border border-black/10 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-black/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/20 text-black border border-black/10 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">
                {mode === 'login' && 'Sign in to Skyline'}
                {mode === 'signup' && 'Join Skyline Community'}
                {mode === 'otp' && 'Verify Your Email'}
                {mode === 'forgot' && 'Reset Your Password'}
                {mode === 'reset' && 'Create New Password'}
              </h3>
              <p className="text-xs text-[#555555]">
                {mode === 'login' && 'Access events, tickets, and governance'}
                {mode === 'signup' && 'Select your participation role to get started'}
                {mode === 'otp' && `Enter the 6-digit code sent to ${email}`}
                {mode === 'forgot' && 'We will send a 6-digit OTP code to your email'}
                {mode === 'reset' && 'Enter verification code and choose new password'}
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-full text-black hover:bg-black/5 border border-black/10 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-red-mid/20 text-red-mid text-xs font-medium flex items-center gap-2">
            <X className="w-4 h-4 text-red-mid shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-6 overflow-y-auto">
          {/* ===================== LOGIN FORM ===================== */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-black mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skylineorg.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-black">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('forgot');
                    }}
                    className="text-[11px] font-semibold text-accent hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                Sign In
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-black/10" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-[#555555] font-bold bg-white px-3">
                  Or continue with
                </div>
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleOAuth}
                className="w-full py-2.5 px-4 rounded-full border border-black/15 bg-white hover:bg-black/5 text-black text-xs font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Continue with Google
              </button>

              {/* Seed Role Quick Login (Zero Emojis, Clean Lucide Icons) */}
              <div className="mt-5 pt-4 border-t border-black/10">
                <p className="text-[11px] font-bold text-black uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-black" />
                  Fast Switch Seed Accounts:
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('shrinidhimfreefire@gmail.com')}
                    className="p-2 text-left rounded-lg bg-[#fafafa] hover:bg-black hover:text-white border border-black/10 text-black font-semibold transition-all flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>President (Shrinidhi)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('anishbarke9741@gmail.com')}
                    className="p-2 text-left rounded-lg bg-[#fafafa] hover:bg-black hover:text-white border border-black/10 text-black font-semibold transition-all flex items-center gap-1.5"
                  >
                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                    <span>Treasurer (Anish B.)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('shrinidhim9168@gmail.com')}
                    className="p-2 text-left rounded-lg bg-[#fafafa] hover:bg-black hover:text-white border border-black/10 text-black font-semibold transition-all flex items-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Event Head (Shrinidhi 2)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('anishsdmcbm@gmail.com')}
                    className="p-2 text-left rounded-lg bg-[#fafafa] hover:bg-black hover:text-white border border-black/10 text-black font-semibold transition-all flex items-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Member (Anish SDM)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSeedLogin('arkatva.in@gmail.com')}
                    className="col-span-2 p-2 text-left rounded-lg bg-[#fafafa] hover:bg-black hover:text-white border border-black/10 text-black font-semibold transition-all flex items-center gap-1.5"
                  >
                    <HandHeart className="w-3.5 h-3.5 shrink-0" />
                    <span>Volunteer (Arkatva)</span>
                  </button>
                </div>
              </div>

              <div className="text-center pt-2">
                <span className="text-xs text-[#555555]">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-xs font-bold text-black hover:underline"
                >
                  Join Skyline
                </button>
              </div>
            </form>
          )}

          {/* ===================== FORGOT PASSWORD: REQUEST OTP ===================== */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#fafafa] border border-black/10 text-center">
                <Mail className="w-8 h-8 text-black mx-auto mb-2" />
                <h4 className="text-sm font-bold text-black">Reset Account Password</h4>
                <p className="text-xs text-[#555555] mt-1">
                  Enter your registered email address. We will dispatch a 6-digit OTP code to verify your identity.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1.5">Registered Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skylineorg.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                Send Reset OTP Code
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-xs font-semibold text-black hover:underline flex items-center justify-center gap-1 mx-auto"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {/* ===================== RESET PASSWORD: SUBMIT OTP & NEW PASSWORD ===================== */}
          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#fafafa] border border-black/10 text-center">
                <Clock className="w-8 h-8 text-black mx-auto mb-2" />
                <h4 className="text-sm font-bold text-black">Enter Reset OTP</h4>
                <p className="text-xs text-[#555555] mt-1">
                  Enter the 6-digit code sent to <span className="font-semibold text-black">{email}</span> and specify your new password.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">6-Digit Code</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.trim())}
                  placeholder="1 2 3 4 5 6"
                  className="w-full py-2.5 text-center text-xl font-mono tracking-widest font-bold rounded-xl border border-black/20 focus:outline-none focus:border-black text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading || resetCode.length !== 6}
                className="w-full py-2.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Confirm & Reset Password
              </button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-[#555555] hover:text-black font-medium"
                >
                  ← Edit Email
                </button>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="font-bold text-black hover:underline"
                >
                  Resend OTP Code
                </button>
              </div>
            </form>
          )}

          {/* ===================== SIGNUP FORM ===================== */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-black mb-2">Select Account Type</label>
                <div className="space-y-2">
                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedRole === 'MEMBER'
                        ? 'border-black bg-[#fafafa]'
                        : 'border-black/10 bg-white hover:bg-[#fafafa]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="MEMBER"
                      checked={selectedRole === 'MEMBER'}
                      onChange={() => setSelectedRole('MEMBER')}
                      className="mt-1 accent-black"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-black">Collegiate Member</span>
                        <span className="text-[10px] bg-yellow-light/30 text-black border border-black/10 px-2 py-0.2 rounded-full font-bold">
                          Official
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-0.5">
                        Access to student verification, 20% discount on conferences, voting, and leadership tracks.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedRole === 'VISITOR'
                        ? 'border-black bg-[#fafafa]'
                        : 'border-black/10 bg-white hover:bg-[#fafafa]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="VISITOR"
                      checked={selectedRole === 'VISITOR'}
                      onChange={() => setSelectedRole('VISITOR')}
                      className="mt-1 accent-black"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-black">Guest / Ticket Buyer</span>
                        <span className="text-[10px] bg-green-mid/15 text-green-mid border border-green-mid/20 px-2 py-0.2 rounded-full font-bold">
                          General
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-0.5">
                        Purchase tickets for public conferences, galas, and official campus apparel.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedRole === 'VOLUNTEER'
                        ? 'border-black bg-[#fafafa]'
                        : 'border-black/10 bg-white hover:bg-[#fafafa]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleSelection"
                      value="VOLUNTEER"
                      checked={selectedRole === 'VOLUNTEER'}
                      onChange={() => setSelectedRole('VOLUNTEER')}
                      className="mt-1 accent-black"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <HandHeart className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-black">Volunteer Crew</span>
                        <span className="text-[10px] bg-accent/20 text-black border border-black/10 px-2 py-0.2 rounded-full font-bold">
                          Crew
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-0.5">
                        Join event organizing crews, logistics, stage management, and earn verified volunteer certificates.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Personal Details */}
              <div>
                <label className="block text-xs font-semibold text-black mb-1">Full Legal Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skylineorg.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Create Account & Send Verification OTP
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-[#555555]">Already registered? </span>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-xs font-bold text-black hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* ===================== OTP VERIFICATION FORM ===================== */}
          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#fafafa] border border-black/10 text-center">
                <Clock className="w-8 h-8 text-black mx-auto mb-2" />
                <h4 className="text-sm font-bold text-black">Enter 6-Digit Email Code</h4>
                <p className="text-xs text-[#555555] mt-1">
                  We sent a six-digit verification code to <span className="font-semibold text-black">{email}</span>.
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
                  className="w-full py-3 text-center text-2xl font-mono tracking-widest font-bold rounded-xl border-2 border-black focus:outline-none text-black"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-2.5 px-4 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Verify Email & Complete Registration
              </button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-[#555555] hover:text-black font-medium"
                >
                  ← Edit Email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendingOtp}
                  className="font-bold text-black hover:underline flex items-center gap-1 disabled:opacity-50"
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
