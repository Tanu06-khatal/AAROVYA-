import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  RefreshCw,
  User as UserIcon,
  Stethoscope,
  FlaskConical,
} from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { RegularUserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { role: urlRole } = useParams<{ role?: string }>();
  const currentRole: RegularUserRole =
    urlRole === 'doctor' ? 'doctor' : urlRole === 'laboratory' ? 'laboratory' : 'patient';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('7HMEJ');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const generateCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setCaptchaInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      showToast('Please enter your email address or username', 'warning');
      return;
    }

    if (!password) {
      showToast('Please enter your password', 'warning');
      return;
    }

    // Optional verification check for captcha if entered
    if (captchaInput.trim() && captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      showToast('Invalid Captcha code. Please try again.', 'error');
      generateCaptcha();
      return;
    }

    setIsLoading(true);
    try {
      const authenticatedUser = await login(identifier, password);
      setIsLoading(false);

      if (!authenticatedUser.isProfileComplete) {
        showToast('Please complete your profile to continue', 'info');
        navigate('/profile/setup');
      } else {
        showToast(`Welcome back, ${authenticatedUser.name}!`, 'success');
        if (authenticatedUser.role === 'doctor') {
          navigate('/doctor/dashboard');
        } else if (authenticatedUser.role === 'laboratory') {
          navigate('/laboratory/dashboard');
        } else {
          navigate('/patient/dashboard');
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      showToast(err.message || 'Authentication failed. Please verify your credentials.', 'error');
    }
  };

  return (
    <AuthLayout
      role={currentRole}
      title="Sign In"
      subtitle="Access your AAROVYA account to manage your health records, consultations, and more."
      brandingTitle="An Intelligent, Unified Healthcare Platform"
      brandingSubtitle="Manage your health records, consult doctors, access laboratory reports and receive AI-powered healthcare assistance — all in one place."
      formMaxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Email Address / Username Field with Leading Mail Icon */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter your email address"
              className="w-full pl-11 pr-4 py-2.5 sm:py-3 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
          </div>
        </div>

        {/* 2. Password Field with Leading Lock Icon & Trailing Eye Toggle */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-[#062B49]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#009C95] hover:text-[#062B49] hover:underline transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-11 pr-11 py-2.5 sm:py-3 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <Eye className="w-5 h-5 stroke-[1.5]" />
              ) : (
                <EyeOff className="w-5 h-5 stroke-[1.5]" />
              )}
            </button>
          </div>
        </div>

        {/* 3. Security Captcha Row */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-2 select-none flex-shrink-0 bg-slate-100/90 px-3 py-2 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={generateCaptcha}
              className="text-slate-600 hover:text-slate-900 transition-transform active:rotate-180 p-0.5"
              title="Refresh Captcha"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <span className="font-mono font-black text-base tracking-[0.2em] text-[#062B49] select-none">
              {captchaCode}
            </span>
          </div>

          <div className="flex-1">
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter CAPTCHA"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all uppercase font-medium"
            />
          </div>
        </div>

        {/* 4. Remember Me Checkbox */}
        <div className="flex items-center pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-medium text-slate-700 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded text-[#00BFA6] focus:ring-[#00BFA6] h-4 w-4 border-slate-300 cursor-pointer"
            />
            <span>Remember Me</span>
          </label>
        </div>

        {/* 5. Sign In Button with Deep Navy & Subtle Teal Hover */}
        <div className="pt-1.5">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#062B49] hover:bg-[#031B30] text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </div>
      </form>

      {/* 6. "Or continue with" Divider */}
      <div className="relative my-4 flex items-center justify-center">
        <div className="border-t border-slate-200 w-full" />
        <span className="bg-white px-3 text-xs text-slate-400 font-medium whitespace-nowrap">
          Or continue with
        </span>
        <div className="border-t border-slate-200 w-full" />
      </div>

      {/* 7. Continue with Google Button */}
      <button
        type="button"
        onClick={() => showToast('Google authentication is configured for verified hospital federation domains.', 'info')}
        className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 flex items-center justify-center gap-2.5 transition-all shadow-2xs hover:border-slate-300 active:scale-[0.99]"
      >
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* 8. Quick Access Demo Role Selector */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Quick Access:
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setIdentifier('patient1@aarovya.health');
              setPassword('SecurePass@2026');
            }}
            className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-[#00BFA6] hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-all"
          >
            <UserIcon className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span>Patient</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIdentifier('priya.sharma@abchospital.com');
              setPassword('SecurePass@2026');
            }}
            className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-[#00BFA6] hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-all"
          >
            <Stethoscope className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
            <span>Doctor</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIdentifier('central@abclabs.in');
              setPassword('SecurePass@2026');
            }}
            className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-[#00BFA6] hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-all"
          >
            <FlaskConical className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <span>Laboratory</span>
          </button>
        </div>
      </div>

      {/* 9. Registration & Gateway Links */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div>
          New to AAROVYA?{' '}
          <Link
            to={`/auth/user/register/${currentRole}`}
            className="font-bold text-[#009C95] hover:text-[#062B49] hover:underline transition-colors"
          >
            Create Account
          </Link>
        </div>
        <Link
          to="/auth"
          className="text-[11px] text-slate-500 hover:text-[#062B49] font-semibold inline-flex items-center gap-1 transition-colors"
        >
          ← Change Access Type
        </Link>
      </div>
    </AuthLayout>
  );
};
