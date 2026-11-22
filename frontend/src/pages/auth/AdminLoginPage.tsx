import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert, Lock, ArrowLeft } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const AdminLoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { loginAdmin } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Please enter your authorized administrator email address or username.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your administrator security password.');
      return;
    }

    setIsLoading(true);
    try {
      await loginAdmin(identifier, password);
      setIsLoading(false);
      showToast('Administrator clearance verified. Welcome to the Admin Console.', 'success');
      navigate('/admin/dashboard');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Administrator authorization failed. Access denied.');
    }
  };

  return (
    <AuthLayout
      role="admin"
      title="Admin Clearance"
      subtitle="National Health Grid Governance & Telemetry Node"
      brandingTitle="National Health Grid Administration Node"
      brandingSubtitle="High-clearance administrative governance console for system-wide auditing, provider credentials verification, and security telemetry."
    >
      {/* Security Banner */}
      <div className="mb-5 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          This terminal provides high-clearance administrative oversight. All access attempts, session durations, and IP telemetry are audited.
        </p>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleAdminSubmit} className="space-y-4">
        {/* Admin Username or Email */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5">
            Admin Email or Username
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. admin@aarovya.health"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-mono"
          />
        </div>

        {/* Admin Password */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5">
            Administrator Security Key
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-[#0f172a] hover:bg-black active:scale-[0.99] text-white font-bold text-sm rounded-md transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>{isLoading ? 'Verifying Clearance...' : 'Authenticate Admin Session'}</span>
          </button>
        </div>
      </form>

      {/* Return to Public Portal */}
      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        Not an administrator?{' '}
        <Link to="/login" className="font-bold text-[#1565c0] hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Regular Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
