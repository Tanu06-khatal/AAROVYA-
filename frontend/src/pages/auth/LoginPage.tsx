import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthLayout, LoginCredentialsForm } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationContext';
import { RegularUserRole } from '../../types';
import { ApiError, getDashboardPathForRole, IS_BACKEND_CONFIGURED } from '../../services/apiClient';

const ROLE_META: Record<
  RegularUserRole,
  {
    heading: string;
    description: string;
    roleBadge: string;
    brandingTitle: string;
    brandingSubtitle: string;
  }
> = {
  patient: {
    heading: 'Patient Sign In',
    description: 'Sign in to access your personal health records, appointments, and sharing controls.',
    roleBadge: 'Patient Portal',
    brandingTitle: 'Your Personal Digital Health Locker',
    brandingSubtitle:
      'Organize medical records, manage appointments, and control who can view your health information.',
  },
  doctor: {
    heading: 'Doctor Sign In',
    description: 'Sign in to review authorized patient records, manage appointments, and issue prescriptions.',
    roleBadge: 'Doctor Workspace',
    brandingTitle: 'Organized Clinical Workspace',
    brandingSubtitle:
      'Manage daily appointments, asynchronous consultations, clinical documentation, and diagnostic orders.',
  },
  laboratory: {
    heading: 'Laboratory Staff Sign In',
    description: 'Sign in to manage diagnostic orders, track tests in progress, and publish verified lab reports.',
    roleBadge: 'Laboratory Portal',
    brandingTitle: 'Diagnostic Operations & Reporting',
    brandingSubtitle:
      'Coordinate assigned diagnostic requisitions, specimen tracking, result validation, and report delivery.',
  },
};

const MAX_DEMO_FAILED_ATTEMPTS = 5;

export const LoginPage: React.FC = () => {
  const { role: urlRole } = useParams<{ role?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const isValidRole = urlRole === 'patient' || urlRole === 'doctor' || urlRole === 'laboratory';
  const currentRole: RegularUserRole = isValidRole ? urlRole : 'patient';

  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const { login, isAuthenticated, user, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const { tr } = useLanguage();
  const { showToast } = useNotifications();

  useEffect(() => {
    setFormError('');
    setFailedAttempts(0);
    setCooldownSeconds(0);
  }, [urlRole]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  // If already authenticated with a valid role, send directly to their authorized dashboard
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  // Never silently fall back an invalid role route to Patient
  if (!isValidRole) {
    return <Navigate to="/auth/user/roles" replace />;
  }

  const meta = ROLE_META[currentRole];
  const wasSessionExpired = Boolean((location.state as { expired?: boolean } | null)?.expired || sessionExpiredMessage);

  const handleSubmitCredentials = async (
    trimmedEmail: string,
    password: string,
    rememberMe: boolean
  ) => {
    clearSessionExpiredMessage();
    setFormError('');
    setIsLoading(true);
    try {
      const authenticatedUser = await login(trimmedEmail, password, currentRole, rememberMe);

      if (authenticatedUser.role !== currentRole) {
        setFormError('Your account role does not match this sign-in portal.');
        setIsLoading(false);
        return;
      }

      setFailedAttempts(0);
      setCooldownSeconds(0);
      setIsLoading(false);
      if (authenticatedUser.isProfileComplete === false) {
        showToast('Please complete your profile to continue.', 'info');
        navigate('/profile/setup', { replace: true });
      } else {
        showToast(`Welcome back, ${authenticatedUser.name}.`, 'success');
        navigate(getDashboardPathForRole(authenticatedUser.role), { replace: true });
      }
    } catch (err: unknown) {
      setIsLoading(false);
      if (err instanceof ApiError && err.status === 429) {
        setCooldownSeconds(err.retryAfterSeconds || 30);
      } else if (!IS_BACKEND_CONFIGURED) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= MAX_DEMO_FAILED_ATTEMPTS) {
          setCooldownSeconds(30);
          setFailedAttempts(0);
        }
      }
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Invalid email address or password.';
      setFormError(message);
    }
  };

  return (
    <AuthLayout
      role={currentRole}
      roleBadge={meta.roleBadge}
      title={meta.heading}
      subtitle={meta.description}
      brandingTitle={meta.brandingTitle}
      brandingSubtitle={meta.brandingSubtitle}
      formMaxWidth="md"
    >
      <LoginCredentialsForm
        idPrefix="login"
        emailPlaceholder="Enter your email address"
        passwordPlaceholder="Enter your password"
        submitButtonClassName="w-full min-h-[44px] py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-semibold text-[15px] rounded-lg transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
        forgotPasswordTo="/forgot-password"
        isLoading={isLoading}
        cooldownSeconds={cooldownSeconds}
        formError={formError}
        sessionExpiredBanner={
          wasSessionExpired
            ? sessionExpiredMessage || 'Your session has expired. Please sign in again.'
            : null
        }
        resetKey={urlRole}
        onClearFormError={() => setFormError('')}
        onSubmitCredentials={handleSubmitCredentials}
      />

      <div className="mt-4 pt-4 border-t border-borderLight space-y-3 text-center">
        <Link
          to={`/auth/user/register/${currentRole}`}
          className="w-full min-h-[42px] py-2.5 px-4 rounded-lg border-2 border-primary/30 bg-primary-50/60 hover:bg-primary-50 hover:border-primary text-primary font-bold text-sm flex items-center justify-center transition-colors"
        >
          {tr('Create New Account')}
        </Link>

        <Link
          to="/auth/user/roles"
          className="w-full text-sm font-semibold text-textSecondary hover:text-primary inline-flex items-center justify-center gap-1.5 py-1.5 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{tr('Go Back to Role Selection')}</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
