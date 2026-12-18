import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, AlertCircle, Info } from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { validateEmail, focusFirstInvalidField } from '../../utils/validation';
import { IS_BACKEND_CONFIGURED, apiRequest } from '../../services/apiClient';
import { useNotifications } from '../../context/NotificationContext';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'info' | 'error'; text: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { showToast } = useNotifications();

  const handleSendRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setStatusMessage(null);
    const trimmed = email.trim();
    const res = validateEmail(trimmed, true);
    if (!res.valid) {
      setEmailError(res.error || 'Enter a valid email address.');
      focusFirstInvalidField(formRef.current);
      return;
    }

    setEmailError('');
    if (!IS_BACKEND_CONFIGURED) {
      setStatusMessage({
        type: 'info',
        text: 'Password reset emails require the Spring Boot backend service to be connected. Please contact your system administrator or sign in with your configured credentials.',
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email: trimmed }),
      });
      setIsLoading(false);
      showToast('If an account exists for that email, password reset instructions have been sent.', 'success');
      setStatusMessage({
        type: 'info',
        text: 'If an account is associated with that email address, reset instructions have been sent.',
      });
    } catch (err: unknown) {
      setIsLoading(false);
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error && err.message
            ? err.message
            : 'Password reset service is currently unavailable.',
      });
    }
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your registered email address to request password recovery."
      formMaxWidth="md"
    >
      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`mb-4 p-3 rounded-lg border text-sm flex items-start gap-2 ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-danger'
              : 'bg-blue-50 border-blue-300 text-textPrimary'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Info className="w-4 h-4 text-info flex-shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSendRecovery} noValidate className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="type-form-label block mb-1.5">
            Email Address <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={150}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              placeholder="name@example.com"
              className={`aarovya-input pl-10 pr-3.5 ${emailError ? 'border-danger focus:border-danger' : ''}`}
            />
          </div>
          {emailError && (
            <p id="forgot-email-error" role="alert" className="type-form-error mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{emailError}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[44px] py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-semibold text-[15px] rounded-lg transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {isLoading ? 'Sending Request...' : 'Request Password Reset'}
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
