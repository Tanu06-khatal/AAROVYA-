import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, ShieldAlert, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  EMAIL_MAX_LENGTH,
  validateEmail,
  validatePassword,
  focusFirstInvalidField,
} from '../../utils/validation';

export interface LoginCredentialsFormProps {
  idPrefix: string;
  emailPlaceholder?: string;
  passwordPlaceholder?: string;
  submitButtonClassName: string;
  forgotPasswordTo?: string;
  isLoading: boolean;
  cooldownSeconds?: number;
  formError?: string;
  formErrorVariant?: 'error' | 'admin';
  sessionExpiredBanner?: string | null;
  resetKey?: string;
  onClearFormError: () => void;
  onSubmitCredentials: (
    trimmedEmail: string,
    password: string,
    rememberMe: boolean
  ) => Promise<void> | void;
}

export const LoginCredentialsForm: React.FC<LoginCredentialsFormProps> = ({
  idPrefix,
  emailPlaceholder = 'Enter your email address',
  passwordPlaceholder = 'Enter your password',
  submitButtonClassName,
  forgotPasswordTo = '/forgot-password',
  isLoading,
  cooldownSeconds = 0,
  formError,
  formErrorVariant = 'error',
  sessionExpiredBanner,
  resetKey,
  onClearFormError,
  onSubmitCredentials,
}) => {
  const { tr } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    setFieldErrors({});
    setTouched({ email: false, password: false });
    setCapsLockOn(false);
  }, [resetKey]);

  const validateSingleEmail = (value: string) => {
    const res = validateEmail(value, true);
    setFieldErrors((prev) => ({ ...prev, email: res.valid ? undefined : res.error }));
    return res.valid;
  };

  const validateSinglePassword = (value: string) => {
    const res = validatePassword(value, { isRegistration: false });
    setFieldErrors((prev) => ({ ...prev, password: res.valid ? undefined : res.error }));
    return res.valid;
  };

  const handlePasswordKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || cooldownSeconds > 0) return;

    onClearFormError();
    setTouched({ email: true, password: true });

    const trimmedEmail = email.trim();
    if (trimmedEmail !== email) {
      setEmail(trimmedEmail);
    }

    const emailRes = validateEmail(trimmedEmail, true);
    const passwordRes = validatePassword(password, { isRegistration: false });

    const nextErrors: { email?: string; password?: string } = {};
    if (!emailRes.valid) nextErrors.email = emailRes.error;
    if (!passwordRes.valid) nextErrors.password = passwordRes.error;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      focusFirstInvalidField(formRef.current);
      return;
    }

    setFieldErrors({});
    await onSubmitCredentials(trimmedEmail, password, rememberMe);
  };

  const emailId = `${idPrefix}-email`;
  const passwordId = `${idPrefix}-password`;
  const emailErrorId = `${idPrefix}-email-error`;
  const passwordErrorId = `${idPrefix}-password-error`;

  const ErrorIcon = formErrorVariant === 'admin' ? ShieldAlert : AlertCircle;

  return (
    <>
      {sessionExpiredBanner && !formError && (
        <div
          role="status"
          className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{tr(sessionExpiredBanner)}</span>
        </div>
      )}

      {cooldownSeconds > 0 && (
        <div
          role="status"
          className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-sm flex items-start gap-2"
        >
          <Clock className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {tr('Too many sign-in attempts. Temporary waiting period:')}{' '}
            <strong>{cooldownSeconds}s</strong>.
          </span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-300 text-danger text-sm flex items-start gap-2"
        >
          <ErrorIcon className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{tr(formError)}</span>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor={emailId} className="type-form-label block mb-1.5">
            {tr('Email Address')} <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <Mail
              className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={EMAIL_MAX_LENGTH}
              required
              value={email}
              onChange={(e) => {
                const nextVal = e.target.value;
                setEmail(nextVal);
                if (formError) onClearFormError();
                if (fieldErrors.email || touched.email) {
                  validateSingleEmail(nextVal);
                }
              }}
              onBlur={() => {
                const trimmed = email.trim();
                if (trimmed !== email) setEmail(trimmed);
                setTouched((prev) => ({ ...prev, email: true }));
                validateSingleEmail(trimmed);
              }}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? emailErrorId : undefined}
              placeholder={tr(emailPlaceholder)}
              className={`aarovya-input pl-10 pr-3.5 ${
                fieldErrors.email ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p id={emailErrorId} role="alert" className="type-form-error mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{tr(fieldErrors.email)}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor={passwordId} className="type-form-label">
              {tr('Password')} <span className="text-danger">*</span>
            </label>
            <Link
              to={forgotPasswordTo}
              className="text-[13px] font-semibold text-primary hover:underline"
            >
              {tr('Forgot password?')}
            </Link>
          </div>
          <div className="relative">
            <Lock
              className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={passwordId}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                const nextVal = e.target.value;
                setPassword(nextVal);
                if (formError) onClearFormError();
                if (fieldErrors.password || touched.password) {
                  validateSinglePassword(nextVal);
                }
              }}
              onKeyDown={handlePasswordKeyEvent}
              onKeyUp={handlePasswordKeyEvent}
              onBlur={() => {
                setCapsLockOn(false);
                if (touched.password || password.length > 0) {
                  setTouched((prev) => ({ ...prev, password: true }));
                  validateSinglePassword(password);
                }
              }}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? passwordErrorId : undefined}
              placeholder={tr(passwordPlaceholder)}
              className={`aarovya-input pl-10 pr-11 ${
                fieldErrors.password ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={tr(showPassword ? 'Hide password' : 'Show password')}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p id={passwordErrorId} role="alert" className="type-form-error mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{tr(fieldErrors.password)}</span>
            </p>
          )}
          {capsLockOn && !fieldErrors.password && (
            <p className="text-xs font-medium text-amber-700 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{tr('Caps Lock is on.')}</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-textSecondary select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
            />
            <span>{tr('Remember me')}</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || cooldownSeconds > 0}
          className={submitButtonClassName}
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>{tr('Signing In...')}</span>
            </>
          ) : cooldownSeconds > 0 ? (
            <span>{tr('Wait')} {cooldownSeconds}s</span>
          ) : (
            <span>{tr('Sign In')}</span>
          )}
        </button>
      </form>
    </>
  );
};
