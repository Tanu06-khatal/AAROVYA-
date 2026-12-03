import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { ShieldCheck } from 'lucide-react';

interface AuthFormPanelProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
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
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-[480px]',
    lg: 'max-w-[560px]',
    xl: 'max-w-3xl',
  };

  return (
    <div className="auth-form-panel p-4 sm:p-6 lg:p-10 flex flex-col justify-between items-center bg-[#F5F9FC] text-slate-800 min-h-screen">
      {/* Top spacer for balanced vertical alignment */}
      <div className="w-full h-2 sm:h-4 flex-shrink-0" />

      {/* ========================================================
          CENTERED ELEGANT WHITE AUTHENTICATION CARD
          (Recreated from Reference 1 & Old AAROVYA Design)
      ======================================================== */}
      <div
        className={`w-full ${maxWidthClasses[formMaxWidth]} bg-white rounded-3xl shadow-xl shadow-[#062B49]/5 border border-slate-200/80 p-6 sm:p-8 lg:p-10 my-auto transition-all`}
      >
        {/* Top of Card: Centered AAROVYA Brand Logo */}
        {showLogoInCard && (
          <div className="text-center mb-5 flex flex-col items-center select-none">
            <BrandLogo size="auth" showSubtitle={false} linkTo="/" />
          </div>
        )}

        {/* Section Heading & Supporting Text */}
        {title && (
          <div className="mb-5 text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#062B49] tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Injected Form Component */}
        {children}
      </div>

      {/* ========================================================
          BOTTOM FOOTER: ABDM & HIPAA Standards Notice
      ======================================================== */}
      <div className="w-full text-center text-[11px] text-slate-400 font-medium py-3 flex-shrink-0 flex items-center justify-center gap-1.5 select-none">
        <ShieldCheck className="w-3.5 h-3.5 text-[#00BFA6]" />
        <span>AAROVYA Health Grid • Encrypted under ABDM & HIPAA Standards</span>
      </div>
    </div>
  );
};
