import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, ArrowLeft, AlertCircle, Lock, KeyRound } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useNotifications } from '../../context/NotificationContext';

export const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const passedIdentifier = (location.state as any)?.identifier || '';

  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!otpCode || otpCode.length < 4) {
      setErrorMsg('Please enter the 6-digit verification code sent to your contact.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('New password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify your entries.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast('Password updated successfully! You may now sign in.', 'success');
      navigate('/auth');
    }, 900);
  };

  return (
    <AuthLayout
      title="Set New Password"
      subtitle={
        passedIdentifier
          ? `Enter the verification code sent to ${passedIdentifier} and choose a secure password.`
          : 'Enter your verification code and choose a secure password for your health locker.'
      }
      brandingTitle="An Intelligent, Unified Healthcare Platform"
      brandingSubtitle="Manage your health records, consult doctors, access laboratory reports and receive AI-powered healthcare assistance — all in one place."
      formMaxWidth="md"
    >
      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleResetPassword} className="space-y-4">
        {/* Verification Code */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1.5">
            6-Digit Verification Code
          </label>
          <div className="relative">
            <KeyRound className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type="text"
              required
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="e.g. 582910"
              className="w-full pl-11 pr-4 py-2.5 sm:py-3 text-base font-mono tracking-widest bg-slate-50/60 border border-slate-200 rounded-xl text-[#062B49] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all text-center font-bold"
            />
          </div>
        </div>

        {/* New Password */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1.5">New Password</label>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 8 chars)"
              className="w-full pl-11 pr-11 py-2.5 sm:py-3 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye className="w-5 h-5 stroke-[1.5]" /> : <EyeOff className="w-5 h-5 stroke-[1.5]" />}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1.5">Confirm New Password</label>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full pl-11 pr-11 py-2.5 sm:py-3 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <Eye className="w-5 h-5 stroke-[1.5]" /> : <EyeOff className="w-5 h-5 stroke-[1.5]" />}
            </button>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#062B49] hover:bg-[#031B30] active:scale-[0.99] text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#062B49] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#00BFA6]" />
            <span>{isLoading ? 'Updating Password...' : 'Reset Password'}</span>
          </button>
        </div>
      </form>

      {/* Return to Sign In */}
      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        <Link to="/auth" className="font-bold text-[#009C95] hover:text-[#062B49] hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
