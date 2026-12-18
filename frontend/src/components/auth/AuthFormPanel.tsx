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
}

export const AuthFormPanel: React.FC<AuthFormPanelProps> = ({
  children,
  title,
  subtitle,
  formMaxWidth = 'md',
  showLogoInCard = true,
}) => {
  const { tr } = useLanguage();
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-[490px]',
    lg: 'max-w-[560px]',
    xl: 'max-w-3xl',
  };

  return (
    <div className="auth-form-panel p-4 sm:p-6 lg:p-8 flex flex-col justify-between items-center bg-background text-textPrimary min-h-screen lg:min-h-0">
      <div className="w-full flex justify-end flex-shrink-0 pb-2">
        <LanguageSelector />
      </div>

      <div
        className={`relative w-full ${maxWidthClasses[formMaxWidth]} bg-surface rounded-2xl auth-highlight-card overflow-hidden p-5 sm:p-7 my-auto`}
      >
        <div className="absolute top-0 inset-x-0 h-1.5 bg-primary" />

        <div className="pt-1">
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

          {children}
        </div>
      </div>

      <div className="w-full text-center text-[13px] text-textSecondary py-3 flex-shrink-0">
        {tr('AAROVYA — Digital Health Locker & Care Coordination Platform')}
      </div>
    </div>
  );
};
