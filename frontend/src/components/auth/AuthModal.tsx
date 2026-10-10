import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { api } from '../../lib/api';
import { ImageUpload } from '../common/ImageUpload';
import {
  X,
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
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
  FileText,
  Phone,
  GraduationCap,
  Building,
  AlertCircle,
  Eye
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, authInitialRole, closeAuthModal, addToast, setActiveTab } = useUIStore();
  const { setAuth } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'signup' | 'otp' | 'forgot' | 'reset'>(authModalMode || 'login');
  const [selectedRole, setSelectedRole] = useState<'MEMBER' | 'VISITOR' | 'VOLUNTEER'>(authInitialRole || 'MEMBER');

  // Step state for multi-step signup
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);

  // Form Fields - Step 1: Basic Identity
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Form Fields - Step 2: Role Details & Documents
  const [phone, setPhone] = useState('');
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [institution, setInstitution] = useState('Skyline Institute of Technology');
  const [academicProgram, setAcademicProgram] = useState('Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState<number | string>(2027);
  const [idDocumentUrl, setIdDocumentUrl] = useState('');
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [availability, setAvailability] = useState('Weekends & Event Days');

  // OTP Fields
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

  // Step 1 Validation
  const validateStep1 = (): boolean => {
    setError(null);
    if (!name.trim() || name.trim().length < 2) {
      setError('Full legal name is required (minimum 2 characters)');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setError('Please provide a valid email address');
      return false;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  // Step 2 Validation
  const validateStep2 = (): boolean => {
    setError(null);
    if (selectedRole === 'MEMBER') {
      if (!studentIdNumber.trim()) {
        setError('Student Identification Number (SRN / USN) is required for Member verification');
        return false;
      }
      if (!institution.trim()) {
        setError('College or Institution name is required');
        return false;
      }
      if (!idDocumentUrl.trim()) {
        setError('Please upload your Student ID Card document for verification');
        return false;
      }
    } else if (selectedRole === 'VOLUNTEER') {
      if (!skills.trim()) {
        setError('Please list at least one skill or area of experience');
        return false;
      }
      if (!interests.trim()) {
        setError('Please mention your interests or preferred committee');
        return false;
      }
    } else if (selectedRole === 'VISITOR') {
      if (!phone.trim()) {
        setError('Phone number is required for guest booking notifications');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (signupStep === 1) {
      if (validateStep1()) {
        setSignupStep(2);
      }
    } else if (signupStep === 2) {
      if (validateStep2()) {
        setSignupStep(3);
      }
    }
  };

  const handlePrevStep = () => {
    setError(null);
    if (signupStep > 1) {
      setSignupStep((prev) => (prev - 1) as 1 | 2 | 3);
    }
  };

  // Handle Signup Submission on Step 3
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateStep1() || !validateStep2()) {
      return;
    }

    setLoading(true);
    try {
      const targetRole = selectedRole === 'VISITOR' ? 'BUYER_VISITOR' : selectedRole;
      const res = await api.post('/auth/signup', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        userType: targetRole,
        role: targetRole,
        avatarUrl: avatarUrl || undefined,
        phone: phone.trim() || undefined,
        studentIdNumber: studentIdNumber.trim() || undefined,
        institution: institution.trim() || undefined,
        academicProgram: academicProgram.trim() || undefined,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        idDocumentUrl: idDocumentUrl || undefined,
        skills: skills.trim() || undefined,
        interests: interests.trim() || undefined,
        availability: availability.trim() || undefined,
        supportingDocUrl: idDocumentUrl || undefined,
      });

      if (res.data?.data?.otp) {
        console.log('[Skyline Registration OTP]:', res.data.data.otp);
      }

      addToast({
        type: 'info',
        title: 'Verification Code Dispatched',
        message: `A 6-digit confirmation code was sent to ${email}.`,
      });
      setMode('otp');
    } catch (err: any) {
      console.error('[Signup Error]:', err);
      setError(err.response?.data?.message || err.message || 'Registration failed');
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
        email: email.trim().toLowerCase(),
        code: otp.trim(),
        type: 'SIGNUP',
      });

      const { user, token } = res.data.data;
      setAuth(user, token);

      if (selectedRole === 'MEMBER') {
        addToast({
          type: 'info',
          title: 'Account Created — Verification Pending',
          message: 'Your registration is confirmed. Your student ID is currently under review by the Club President.',
        });
      } else {
        addToast({
          type: 'success',
          title: 'Account Verified!',
          message: 'Welcome to Skyline Student Organization.',
        });
      }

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
    const roleParam = selectedRole === 'VISITOR' ? 'BUYER_VISITOR' : selectedRole;
    const origin = window.location.origin;
    api
      .get(`/auth/google/url?userType=${roleParam}&origin=${encodeURIComponent(origin)}`)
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
      <div
        className={`relative w-full ${
          mode === 'signup' ? 'max-w-xl' : 'max-w-md'
        } bg-white rounded-2xl border border-black/10 shadow-xl overflow-hidden flex flex-col max-h-[92vh] transition-all`}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-black/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/20 text-black border border-black/10 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">
                {mode === 'login' && 'Sign in to Skyline'}
                {mode === 'signup' && `Join Skyline Community (Step ${signupStep} of 3)`}
                {mode === 'otp' && 'Verify Your Email'}
                {mode === 'forgot' && 'Reset Your Password'}
                {mode === 'reset' && 'Create New Password'}
              </h3>
              <p className="text-xs text-[#555555]">
                {mode === 'login' && 'Access events, tickets, and governance'}
                {mode === 'signup' &&
                  (signupStep === 1
                    ? 'Account role and basic identification'
                    : signupStep === 2
                    ? 'Upload student credentials & verification documents'
                    : 'Review and confirm your registration')}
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

        {/* Step Progress Bar for Multi-Step Signup */}
        {mode === 'signup' && (
          <div className="px-6 pt-3 pb-1 border-b border-black/5 bg-[#fafafa]">
            <div className="flex items-center justify-between text-[11px] font-bold text-black mb-1.5">
              <span className={signupStep >= 1 ? 'text-black' : 'text-[#888888]'}>1. Role & Identity</span>
              <span className={signupStep >= 2 ? 'text-black' : 'text-[#888888]'}>2. Credentials & Documents</span>
              <span className={signupStep === 3 ? 'text-black' : 'text-[#888888]'}>3. Review & Submit</span>
            </div>
            <div className="w-full bg-black/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-black h-full transition-all duration-300"
                style={{ width: `${(signupStep / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-red-mid/20 text-red-mid text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-mid shrink-0" />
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

              {/* Seed Role Quick Login */}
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
                  onClick={() => {
                    setError(null);
                    setSignupStep(1);
                    setMode('signup');
                  }}
                  className="text-xs font-bold text-black hover:underline"
                >
                  Join Skyline
                </button>
              </div>
            </form>
          )}

          {/* ===================== MULTI-STEP SIGNUP WIZARD ===================== */}
          {mode === 'signup' && (
            <form onSubmit={signupStep === 3 ? handleSignup : (e) => { e.preventDefault(); handleNextStep(); }} className="space-y-4">
              {/* STEP 1: ROLE SELECTION & BASIC IDENTITY */}
              {signupStep === 1 && (
                <div className="space-y-4">
                  {/* Role Selection */}
                  <div>
                    <label className="block text-xs font-bold text-black mb-2">1. Select Membership Category</label>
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
                              Requires ID Verification
                            </span>
                          </div>
                          <p className="text-[11px] text-[#555555] mt-0.5">
                            Official student membership. Requires Student ID Card approval by President. 20% discount on conferences, voting, and leadership tracks.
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
                              Instant Access
                            </span>
                          </div>
                          <p className="text-[11px] text-[#555555] mt-0.5">
                            Purchase public event passes, workshops, and official club merchandise without university credentials.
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
                              Requires Council Approval
                            </span>
                          </div>
                          <p className="text-[11px] text-[#555555] mt-0.5">
                            Join event organizing crews, logistics, stage management, and earn verified volunteer certificates.
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Profile Photo Upload */}
                  <div>
                    <ImageUpload
                      endpoint="/upload/profile"
                      value={avatarUrl}
                      onChange={setAvatarUrl}
                      label="Profile Photo (Optional)"
                      helperText="Supported formats: JPEG, PNG, WEBP (Max 10MB)"
                    />
                  </div>

                  {/* Personal Details */}
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">Full Legal Name *</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">Email Address *</label>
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
                      <label className="block text-xs font-semibold text-black mb-1">Password *</label>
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
                      <label className="block text-xs font-semibold text-black mb-1">Confirm Password *</label>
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

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-xs font-semibold text-black hover:underline"
                    >
                      Already have an account? Sign In
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="py-2.5 px-6 rounded-full bg-black hover:bg-black/90 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                    >
                      <span>Next: Role Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative my-3">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-black/10" />
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-[#555555] font-bold bg-white px-3">
                      Or Register Fast With Google
                    </div>
                  </div>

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
                    Continue with Google as {selectedRole === 'MEMBER' ? 'Member' : selectedRole === 'VOLUNTEER' ? 'Volunteer' : 'Visitor'}
                  </button>
                </div>
              )}

              {/* STEP 2: ROLE SPECIFICS & DOCUMENT UPLOAD */}
              {signupStep === 2 && (
                <div className="space-y-4">
                  {selectedRole === 'MEMBER' && (
                    <>
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div className="text-[11px] text-amber-900 leading-relaxed">
                          <strong>Collegiate Verification Requirement:</strong> All new member accounts remain in <strong>Pending Approval</strong> status until your Student ID Card is reviewed and authorized by the Club President.
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-black mb-1">Student ID / SRN *</label>
                          <input
                            type="text"
                            required
                            value={studentIdNumber}
                            onChange={(e) => setStudentIdNumber(e.target.value)}
                            placeholder="e.g. 2024BCSE1049"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-black mb-1">Expected Grad Year *</label>
                          <input
                            type="number"
                            required
                            min={2024}
                            max={2032}
                            value={graduationYear}
                            onChange={(e) => setGraduationYear(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">College / University *</label>
                        <div className="relative">
                          <Building className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={institution}
                            onChange={(e) => setInstitution(e.target.value)}
                            placeholder="e.g. Skyline Institute of Technology"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Academic Program / Department</label>
                        <div className="relative">
                          <GraduationCap className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={academicProgram}
                            onChange={(e) => setAcademicProgram(e.target.value)}
                            placeholder="e.g. Computer Science & Engineering"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                      </div>

                      {/* Official Student ID Card Upload Component */}
                      <div>
                        <ImageUpload
                          endpoint="/upload/id-card"
                          value={idDocumentUrl}
                          onChange={setIdDocumentUrl}
                          label="Official Student ID Card (Required) *"
                          helperText="Upload a clear photo or scan of your physical Student ID card or enrollment letter. Max 10MB."
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Phone Number (Optional)</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {selectedRole === 'VOLUNTEER' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Skills & Key Strengths *</label>
                        <textarea
                          rows={2}
                          required
                          value={skills}
                          onChange={(e) => setSkills(e.target.value)}
                          placeholder="e.g. Photography, stage lighting, event logistics, registration desks"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Preferred Committees & Interests *</label>
                        <textarea
                          rows={2}
                          required
                          value={interests}
                          onChange={(e) => setInterests(e.target.value)}
                          placeholder="e.g. Technical summits, cultural galas, design and media"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Availability Schedule</label>
                        <input
                          type="text"
                          value={availability}
                          onChange={(e) => setAvailability(e.target.value)}
                          placeholder="e.g. Weekends and Friday evenings"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <ImageUpload
                          endpoint="/upload/id-card"
                          value={idDocumentUrl}
                          onChange={setIdDocumentUrl}
                          label="Campus ID or Supporting Credentials (Optional)"
                          helperText="Upload student badge or relevant certificate for faster verification."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Phone Number (For Volunteer Coordination)</label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                        />
                      </div>
                    </>
                  )}

                  {selectedRole === 'VISITOR' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Mobile Contact Number *</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                        <p className="text-[11px] text-[#777777] mt-1">
                          Used to deliver SMS entry passes and booking receipts.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1">Organization / Campus Affiliation (Optional)</label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="e.g. Tech Enthusiast, Parent, External Student"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                        />
                      </div>
                    </>
                  )}

                  <div className="pt-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="py-2.5 px-5 rounded-full border border-black/20 hover:bg-black/5 text-black font-semibold text-xs transition-all flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="py-2.5 px-6 rounded-full bg-black hover:bg-black/90 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                    >
                      <span>Next: Review & Submit</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW & CONFIRM */}
              {signupStep === 3 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-black/15 bg-[#fafafa] space-y-3">
                    <h4 className="text-xs font-bold text-black uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-black" />
                      Review Account Submission
                    </h4>

                    {/* Profile Summary */}
                    <div className="flex items-center gap-3 pb-3 border-b border-black/10">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={name}
                          className="w-12 h-12 rounded-full object-cover border border-black/20"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-accent/30 border border-black/20 flex items-center justify-center font-bold text-base text-black">
                          {name.charAt(0).toUpperCase() || 'U'}
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-bold text-black">{name}</p>
                        <p className="text-[11px] text-[#555555]">{email}</p>
                        <span className="inline-block mt-0.5 text-[10px] font-bold uppercase bg-black text-white px-2 py-0.5 rounded-full">
                          {selectedRole === 'MEMBER'
                            ? 'Collegiate Member'
                            : selectedRole === 'VOLUNTEER'
                            ? 'Volunteer Crew'
                            : 'Guest Ticket Buyer'}
                        </span>
                      </div>
                    </div>

                    {/* Role Details Summary */}
                    {selectedRole === 'MEMBER' && (
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 rounded-lg bg-white border border-black/10">
                          <span className="text-[10px] text-[#777777] block">Student ID (SRN):</span>
                          <span className="font-mono font-bold text-black">{studentIdNumber}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-black/10">
                          <span className="text-[10px] text-[#777777] block">Graduation Year:</span>
                          <span className="font-bold text-black">{graduationYear}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-black/10 col-span-2">
                          <span className="text-[10px] text-[#777777] block">Institution:</span>
                          <span className="font-medium text-black">{institution}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-black/10 col-span-2">
                          <span className="text-[10px] text-[#777777] block">ID Document Attached:</span>
                          {idDocumentUrl ? (
                            <span className="text-[#16a34a] font-semibold flex items-center gap-1 mt-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Official ID Document Uploaded & Verified
                            </span>
                          ) : (
                            <span className="text-rose-600 font-semibold">No Document Attached</span>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedRole === 'VOLUNTEER' && (
                      <div className="text-xs space-y-2">
                        <div className="p-2 rounded-lg bg-white border border-black/10">
                          <span className="text-[10px] text-[#777777] block">Skills:</span>
                          <span className="font-medium text-black">{skills}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-black/10">
                          <span className="text-[10px] text-[#777777] block">Availability:</span>
                          <span className="font-medium text-black">{availability}</span>
                        </div>
                      </div>
                    )}

                    {selectedRole === 'VISITOR' && (
                      <div className="text-xs">
                        <div className="p-2 rounded-lg bg-white border border-black/10">
                          <span className="text-[10px] text-[#777777] block">Contact Phone:</span>
                          <span className="font-mono font-bold text-black">{phone}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Governance Notice */}
                  {selectedRole === 'MEMBER' && (
                    <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-amber-900 leading-relaxed">
                        <strong>Mandatory Approval Notice:</strong> Upon registration, your account status will be set to <strong>Pending Approval</strong>. The Club President must approve your student credentials before member discounts or voting features become active.
                      </p>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="py-2.5 px-5 rounded-full border border-black/20 hover:bg-black/5 text-black font-semibold text-xs transition-all flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Edit</span>
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="py-2.5 px-6 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>Create Account & Send Verification OTP</span>
                    </button>
                  </div>
                </div>
              )}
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
                  onClick={() => {
                    setError(null);
                    setMode('signup');
                  }}
                  className="text-[#555555] hover:text-black font-medium"
                >
                  ← Edit Information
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
        </div>
      </div>
    </div>
  );
};
