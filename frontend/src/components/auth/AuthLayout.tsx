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
}) => {
  const normalizedRole = normalizeUserRole(role);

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
      className="auth-split-layout font-sans"
      data-theme={normalizedRole || undefined}
    >
      <AuthBrandingPanel
        brandingTitle={brandingTitle}
        brandingSubtitle={brandingSubtitle}
        role={normalizedRole || undefined}
      />

      <AuthFormPanel
        title={title}
        subtitle={subtitle}
        roleBadge={roleBadge}
        formMaxWidth={formMaxWidth}
        showLogoInCard={showLogoInCard}
      >
        {children}
      </AuthFormPanel>
    </div>
  );
};
