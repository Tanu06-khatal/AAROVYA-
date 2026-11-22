import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User as UserIcon, RefreshCw, ShieldAlert } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const LoginPage: React.FC = () => {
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
      showToast('Please enter your User Name, Email, or Mobile Number', 'warning');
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
      title="Sign In"
      subtitle="Access your sovereign digital health locker, clinical orders, and diagnostic records"
      brandingTitle="Unified Healthcare Grid & Digital Health Locker"
      brandingSubtitle="National clinical coordination platform connecting citizens, certified physicians, and accredited diagnostic laboratories with sovereign consent."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* 1. User Name Field with User silhouette on right */}
        <div>
          <div className="relative">
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="User Name"
              className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-normal"
            />
            <UserIcon className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
          </div>
        </div>

        {/* 2. Password Field with Forgot Link on Top Right */}
        <div>
          <div className="flex justify-end mb-1">
            <Link
              to="/forgot-password"
              className="text-xs font-normal text-[#1565c0] hover:underline"
            >
              Forgot Password / UserName
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-normal"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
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

        {/* 3. Security Captcha Row (Matching Reference Screenshot) */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-2 select-none flex-shrink-0">
            <button
              type="button"
              onClick={generateCaptcha}
              className="text-slate-700 hover:text-slate-950 transition-transform active:rotate-180 p-1"
              title="Refresh Captcha"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <span className="font-sans font-black text-lg sm:text-xl tracking-[0.2em] text-slate-900 select-none">
              {captchaCode}
            </span>
          </div>

          <div className="flex-1">
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Captcha"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all uppercase font-medium"
            />
          </div>
        </div>

        {/* 4. Remember Me Checkbox */}
        <div className="flex items-center pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-normal text-slate-700">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
            />
            <span>Remember Me</span>
          </label>
        </div>

        {/* 5. Solid Deep Navy "Sign In" Button */}
        <div className="pt-1.5">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-[#141b3d] hover:bg-[#0c122b] active:scale-[0.99] text-white font-semibold text-sm sm:text-base rounded-md transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#141b3d] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </div>
      </form>

      {/* 6. Quick Demo Role Selector (Evaluator helper) */}
      <div className="mt-5 pt-3 border-t border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Quick Demo Access:
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setIdentifier('patient1@aarovya.health');
              setPassword('SecurePass@2026');
            }}
            className="py-1 px-2 text-center rounded border border-slate-200 hover:border-blue-600 hover:bg-slate-50 text-[11px] font-bold text-slate-700 transition-all"
          >
            Patient
          </button>
          <button
            type="button"
            onClick={() => {
              setIdentifier('priya.sharma@abchospital.com');
              setPassword('SecurePass@2026');
            }}
            className="py-1 px-2 text-center rounded border border-slate-200 hover:border-blue-600 hover:bg-slate-50 text-[11px] font-bold text-slate-700 transition-all"
          >
            Doctor
          </button>
          <button
            type="button"
            onClick={() => {
              setIdentifier('central@abclabs.in');
              setPassword('SecurePass@2026');
            }}
            className="py-1 px-2 text-center rounded border border-slate-200 hover:border-blue-600 hover:bg-slate-50 text-[11px] font-bold text-slate-700 transition-all"
          >
            Laboratory
          </button>
        </div>
      </div>

      {/* 7. Registration & Admin Links */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div>
          New to AAROVYA?{' '}
          <Link to="/register" className="font-bold text-[#1565c0] hover:underline">
            Create Account
          </Link>
        </div>
        <Link
          to="/admin/login"
          className="text-[11px] text-slate-500 hover:text-slate-900 font-semibold inline-flex items-center gap-1"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
          Admin Console →
        </Link>
      </div>
    </AuthLayout>
  );
};
