import React, { useEffect } from 'react';
import { AuthBrandingPanel } from './AuthBrandingPanel';
import { AuthFormPanel } from './AuthFormPanel';
import { UserRole } from '../../types';
import { normalizeUserRole } from '../../services/apiClient';

export interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  brandingTitle?: string;
  brandingSubtitle?: string;
  role?: UserRole | string;
  roleBadge?: string;
  formMaxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  showLogoInCard?: boolean;
  centeredRegistration?: boolean;
  centeredProfileSetup?: boolean;
  headerContent?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  brandingTitle,
  brandingSubtitle,
  role,
  roleBadge,
  formMaxWidth = 'md',
  showLogoInCard = true,
  centeredRegistration = false,
  centeredProfileSetup = false,
  headerContent,
}) => {
  const normalizedRole = normalizeUserRole(role);
  const isCenteredLayout = centeredRegistration || centeredProfileSetup;

  useEffect(() => {
    if (normalizedRole) {
      document.documentElement.setAttribute('data-theme', normalizedRole);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    return () => {
      document.documentElement.removeAttribute('data-theme');
    };
  }, [normalizedRole]);

  return (
    <div
      className={`auth-split-layout font-sans ${isCenteredLayout ? 'auth-centered-registration-layout' : ''} ${
        centeredProfileSetup ? 'auth-centered-profile-setup-layout' : ''
      }`}
      data-theme={normalizedRole || undefined}
    >
      <AuthBrandingPanel
        key={normalizedRole || 'default'}
        brandingTitle={brandingTitle}
        brandingSubtitle={brandingSubtitle}
        role={normalizedRole || undefined}
        backgroundOnly={isCenteredLayout}
        staticBackground={centeredProfileSetup}
      />

      <AuthFormPanel
        title={title}
        subtitle={subtitle}
        roleBadge={roleBadge}
        formMaxWidth={formMaxWidth}
        showLogoInCard={showLogoInCard}
        centeredRegistration={isCenteredLayout}
        profileSetupCard={centeredProfileSetup}
        headerContent={headerContent}
      >
        {children}
      </AuthFormPanel>
    </div>
  );
};
