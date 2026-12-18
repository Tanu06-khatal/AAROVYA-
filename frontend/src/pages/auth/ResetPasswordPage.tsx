import React, { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, AlertCircle, Lock, Check } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { useNotifications } from '../../context/NotificationContext';
import {
  validatePassword,
  validateConfirmPassword,
  evaluatePasswordStrength,
  focusFirstInvalidField,
} from '../../utils/validation';
import { IS_BACKEND_CONFIGURED, apiRequest } from '../../services/apiClient';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [errorMsg, setErrorMsg] = useState('');

  const formRef = useRef<HTMLFormElement>(null);
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const strength = evaluatePasswordStrength(newPassword);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setErrorMsg('');
    const passRes = validatePassword(newPassword, { isRegistration: true });
    const confirmRes = validateConfirmPassword(newPassword, confirmPassword);

    const nextErrors: { password?: string; confirm?: string } = {};
    if (!passRes.valid) nextErrors.password = passRes.error;
    if (!confirmRes.valid) nextErrors.confirm = confirmRes.error;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      focusFirstInvalidField(formRef.current);
      return;
    }

    if (!IS_BACKEND_CONFIGURED || !resetToken) {
      setErrorMsg('A valid backend password reset token is required to update your password.');
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      setIsLoading(false);
      showToast('Password updated successfully. You may now sign in.', 'success');
      navigate('/auth', { replace: true });
    } catch (err: unknown) {
      setIsLoading(false);
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reset password. Your reset link may have expired.'
      );
    }
  };

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Choose a strong password for your AAROVYA account."
      formMaxWidth="md"
    >
      {errorMsg && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-300 text-danger text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form ref={formRef} onSubmit={handleResetPassword} noValidate className="space-y-4">
        <div>
          <label htmlFor="reset-password" className="type-form-label block mb-1.5">
            New Password <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="reset-password"
              name="new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              maxLength={72}
              required
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              aria-invalid={!!fieldErrors.password}
              placeholder="Min 8 characters"
              className={`aarovya-input pl-10 pr-10 ${fieldErrors.password ? 'border-danger focus:border-danger' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary p-1.5"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p role="alert" className="type-form-error mt-1">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="reset-confirm" className="type-form-label block mb-1.5">
            Confirm New Password <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="reset-confirm"
              name="confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              maxLength={72}
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirm) setFieldErrors((p) => ({ ...p, confirm: undefined }));
              }}
              aria-invalid={!!fieldErrors.confirm}
              placeholder="Re-enter new password"
              className={`aarovya-input pl-10 pr-10 ${fieldErrors.confirm ? 'border-danger focus:border-danger' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((p) => !p)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary p-1.5"
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.confirm && (
            <p role="alert" className="type-form-error mt-1">{fieldErrors.confirm}</p>
          )}
        </div>

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-textSecondary">
          <div className="flex justify-between font-semibold text-textPrimary">
            <span>Strength</span>
            <span>{strength.label}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              { ok: strength.checks.minLength, label: '8+ chars' },
              { ok: strength.checks.hasUpper, label: 'Uppercase' },
              { ok: strength.checks.hasLower, label: 'Lowercase' },
              { ok: strength.checks.hasNumber, label: 'Number' },
              { ok: strength.checks.hasSpecial, label: 'Special' },
            ].map((req) => (
              <span key={req.label} className={`inline-flex items-center gap-1 ${req.ok ? 'text-success font-medium' : ''}`}>
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>{req.label}</span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[44px] py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-semibold text-[15px] rounded-lg transition-colors shadow-xs disabled:opacity-60"
        >
          {isLoading ? 'Updating Password...' : 'Reset Password'}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-borderLight text-center text-sm text-textSecondary">
        <Link to="/auth" className="font-semibold text-primary hover:underline inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
