import React, { useEffect } from 'react';
import { AuthBrandingPanel } from './AuthBrandingPanel';
import { AuthFormPanel } from './AuthFormPanel';

export interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  brandingTitle?: string;
  brandingSubtitle?: string;
  role?: 'patient' | 'doctor' | 'laboratory' | 'admin' | string;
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
  formMaxWidth = 'md',
  showLogoInCard = true,
}) => {
  // Sync data-theme attribute on document root if role is passed
  useEffect(() => {
    if (role && ['patient', 'doctor', 'laboratory', 'admin'].includes(role)) {
      document.documentElement.setAttribute('data-theme', role);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [role]);

  return (
    <div
      className="auth-split-layout selection:bg-[#00BFA6]/20 selection:text-[#062B49] font-sans"
      data-theme={role && ['patient', 'doctor', 'laboratory', 'admin'].includes(role) ? role : undefined}
    >
      {/* ========================================================
          LEFT PANEL: Institutional Branding, Visual & Highlights
      ======================================================== */}
      <AuthBrandingPanel
        brandingTitle={brandingTitle}
        brandingSubtitle={brandingSubtitle}
        role={role}
      />

      {/* ========================================================
          RIGHT PANEL: Floating Centered White Card
      ======================================================== */}
      <AuthFormPanel
        title={title}
        subtitle={subtitle}
        formMaxWidth={formMaxWidth}
        showLogoInCard={showLogoInCard}
      >
        {children}
      </AuthFormPanel>
    </div>
  );
};
