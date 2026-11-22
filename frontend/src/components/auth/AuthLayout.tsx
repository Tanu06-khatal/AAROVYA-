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
  showAppDownload?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  brandingTitle,
  brandingSubtitle,
  role,
  formMaxWidth = 'md',
  showAppDownload = true,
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
      className="auth-split-layout selection:bg-blue-100 selection:text-blue-900 font-sans"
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
          RIGHT PANEL: Institutional Form Interface
      ======================================================== */}
      <AuthFormPanel
        title={title}
        subtitle={subtitle}
        formMaxWidth={formMaxWidth}
        showAppDownload={showAppDownload}
      >
        {children}
      </AuthFormPanel>
    </div>
  );
};
