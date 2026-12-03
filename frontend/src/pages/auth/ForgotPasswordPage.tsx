import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, RefreshCw, KeyRound, AlertCircle } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useNotifications } from '../../context/NotificationContext';

export const ForgotPasswordPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('8KW4Z');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const generateCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let res = '';
    for (let i = 0; i < 5; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(res);
    setCaptchaInput('');
  };

  const handleSendRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered email address or mobile number.');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMsg('Invalid Captcha security code. Please verify.');
      generateCaptcha();
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast('A 6-digit verification code has been dispatched to your contact.', 'success');
      navigate('/reset-password', { state: { identifier: identifier.trim() } });
    }, 900);
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your registered email address or username to receive password reset instructions."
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

      <form onSubmit={handleSendRecovery} className="space-y-4">
        {/* Identifier Input with Leading Mail Icon */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1.5">
            Registered Email Address or Username
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. name@example.com or mobile"
              className="w-full pl-11 pr-4 py-2.5 sm:py-3 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
          </div>
        </div>

        {/* Security Captcha Row */}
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
              required
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter CAPTCHA"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all uppercase font-medium"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#062B49] hover:bg-[#031B30] active:scale-[0.99] text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#062B49] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isLoading ? 'Dispatching Verification...' : 'Send Reset Link'}</span>
          </button>
        </div>
      </form>

      {/* Return to Login */}
      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        Remembered your password?{' '}
        <Link to="/auth" className="font-bold text-[#009C95] hover:text-[#062B49] hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
