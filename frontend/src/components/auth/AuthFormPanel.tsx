import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSelector } from '../common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';

interface AuthFormPanelProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  roleBadge?: string;
  formMaxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  showLogoInCard?: boolean;
  centeredRegistration?: boolean;
  profileSetupCard?: boolean;
  headerContent?: React.ReactNode;
}

export const AuthFormPanel: React.FC<AuthFormPanelProps> = ({
  children,
  title,
  subtitle,
  formMaxWidth = 'md',
  showLogoInCard = true,
  centeredRegistration = false,
  profileSetupCard = false,
  headerContent,
}) => {
  const { tr } = useLanguage();
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-[490px]',
    lg: 'max-w-[560px]',
    xl: 'max-w-3xl',
  };
  const cardHeading = (
    <>
      {showLogoInCard && (
        <div className="flex justify-center mb-3">
          <BrandLogo size="lg" surface="light" showSubtitle={false} linkTo="/" />
        </div>
      )}

      {title && (
        <div className="mb-5 pb-3.5 border-b border-borderLight text-center">
          <h1 className="type-auth-heading">{tr(title)}</h1>
          {subtitle && (
            <p className="type-auth-desc mt-1.5 max-w-md mx-auto">{tr(subtitle)}</p>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className={`auth-form-panel ${centeredRegistration ? 'auth-form-panel-centered-registration' : ''} p-4 sm:p-6 lg:p-8 flex flex-col justify-between items-center bg-background text-textPrimary min-h-screen lg:min-h-0`}>
      <div className="w-full flex justify-end flex-shrink-0 pb-2">
        <LanguageSelector />
      </div>

      <div
        className={`relative w-full ${
          profileSetupCard ? 'max-w-5xl' : maxWidthClasses[formMaxWidth]
        } bg-surface rounded-2xl auth-highlight-card overflow-hidden p-5 sm:p-7 my-auto ${
          centeredRegistration ? 'auth-registration-card' : ''
        } ${profileSetupCard ? 'auth-profile-setup-card' : ''}`}
      >
        <div className="absolute top-0 inset-x-0 h-1.5 bg-primary" />

        {centeredRegistration ? (
          <>
            <div className="auth-registration-header pt-1">
              <div className="auth-registration-heading-row">
                {showLogoInCard && (
                  <BrandLogo size="sm" surface="light" showSubtitle={false} linkTo="/" />
                )}
                {title && (
                  <div className="auth-registration-heading-copy">
                    <h1 className="type-auth-heading">{tr(title)}</h1>
                    {subtitle && (
                      <p className="type-auth-desc mt-1.5">{tr(subtitle)}</p>
                    )}
                  </div>
                )}
              </div>
              {headerContent}
            </div>
            <div className="auth-registration-content">{children}</div>
          </>
        ) : (
          <div className="pt-1">
            {cardHeading}
            {children}
          </div>
        )}
      </div>

      <div className="w-full text-center text-[13px] text-textSecondary py-3 flex-shrink-0">
        {tr('AAROVYA — Digital Health Locker & Care Coordination Platform')}
      </div>
    </div>
  );
};
