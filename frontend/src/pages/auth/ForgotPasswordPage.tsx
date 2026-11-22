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
      title="Recover Account"
      subtitle="Enter your registered User Name, Email, or Mobile to receive security verification instructions."
      brandingTitle="National Health Grid Account Recovery"
      brandingSubtitle="Restore secure access to your ABDM-compatible digital health records and clinical history with multi-factor authentication."
    >
      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSendRecovery} className="space-y-4">
        {/* Identifier Input */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5">
            Registered Email, User Name, or Mobile
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. name@example.com or +91 98221 12345"
              className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-normal"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
          </div>
        </div>

        {/* Security Captcha Row */}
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
              required
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Captcha"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all uppercase font-medium"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-[#141b3d] hover:bg-[#0c122b] active:scale-[0.99] text-white font-semibold text-sm rounded-md transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#141b3d] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isLoading ? 'Dispatching Verification...' : 'Send Recovery Code'}</span>
          </button>
        </div>
      </form>

      {/* Return to Login */}
      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        Remembered your password?{' '}
        <Link to="/login" className="font-bold text-[#1565c0] hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
