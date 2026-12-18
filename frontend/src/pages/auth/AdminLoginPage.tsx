import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthLayout, LoginCredentialsForm } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationContext';
import { ApiError, getDashboardPathForRole, IS_BACKEND_CONFIGURED } from '../../services/apiClient';

const MAX_DEMO_FAILED_ATTEMPTS = 5;

export const AdminLoginPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const { loginAdmin, isAuthenticated, user } = useAuth();
  const { tr } = useLanguage();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const handleAdminSubmit = async (
    trimmedEmail: string,
    password: string,
    rememberMe: boolean
  ) => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      await loginAdmin(trimmedEmail, password, rememberMe);
      setFailedAttempts(0);
      setCooldownSeconds(0);
      setIsLoading(false);
      showToast('Signed in to the Administrator Console.', 'success');
      navigate('/admin/dashboard', { replace: true });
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
          : 'Invalid administrator credentials.';
      setErrorMessage(message);
    }
  };

  return (
    <AuthLayout
      role="admin"
      roleBadge="Administrator Console"
      title="Administrator Sign In"
      subtitle="Restricted access for authorized platform administrators. Public registration is not permitted."
      brandingTitle="Platform Governance & Verification Console"
      brandingSubtitle="Manage user accounts, verify doctor and laboratory registrations, review audit logs, and configure platform settings."
      formMaxWidth="md"
    >
      <LoginCredentialsForm
        idPrefix="admin"
        emailPlaceholder="Enter administrator email"
        passwordPlaceholder="Enter administrator password"
        submitButtonClassName="w-full min-h-[44px] py-2.5 px-4 bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-[15px] rounded-lg transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6D28D9]"
        forgotPasswordTo="/forgot-password"
        isLoading={isLoading}
        cooldownSeconds={cooldownSeconds}
        formError={errorMessage}
        formErrorVariant="admin"
        onClearFormError={() => setErrorMessage('')}
        onSubmitCredentials={handleAdminSubmit}
      />

      <div className="mt-5 pt-4 border-t border-borderLight flex justify-center text-sm text-textSecondary">
        <Link
          to="/auth"
          className="font-semibold text-textPrimary hover:text-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-borderLight hover:border-primary/40 bg-background transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{tr('Back to Access Selection')}</span>
        </Link>
      </div>
    </AuthLayout>
  );
};
