import React from 'react';
import { BrandLogo } from '../common/BrandLogo';

// Google Play Official Store Badge
export const GooglePlayBadge: React.FC = () => (
  <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-900 transition-colors select-none cursor-pointer">
    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
      <path d="M3.6 1.5C3.3 1.8 3.1 2.3 3.1 2.9V21.1C3.1 21.7 3.3 22.2 3.6 22.5L3.7 22.6L14.7 11.6V11.4L3.7 1.4L3.6 1.5Z" fill="#00D2FF" />
      <path d="M18.4 15.3L14.7 11.6V11.4L18.4 7.7L18.5 7.8L22.9 10.3C24.1 11 24.1 12 22.9 12.7L18.5 15.2L18.4 15.3Z" fill="#FFD200" />
      <path d="M14.7 11.4L3.6 22.5C4 22.9 4.7 23 5.5 22.5L18.4 15.3L14.7 11.4Z" fill="#FF3A44" />
      <path d="M14.7 11.6L18.4 7.7L5.5 0.5C4.7 0 4 0.1 3.6 0.5L14.7 11.6Z" fill="#00E676" />
    </svg>
    <div className="text-left leading-tight">
      <div className="text-[7.5px] uppercase tracking-wider text-slate-300 font-medium">GET IT ON</div>
      <div className="text-xs font-bold text-white tracking-tight">Google Play</div>
    </div>
  </div>
);

// Crisp QR Code Graphic matching reference screenshot
export const QRCodeGraphic: React.FC = () => (
  <div className="flex-shrink-0 p-1 bg-white border border-slate-300 rounded-lg shadow-2xs" title="AAROVYA Health QR">
    <svg className="w-9 h-9 text-slate-900" viewBox="0 0 33 33" fill="currentColor">
      {/* Top-left finder pattern */}
      <rect x="2" y="2" width="7" height="7" rx="1" fill="currentColor" />
      <rect x="3.5" y="3.5" width="4" height="4" fill="white" />
      <rect x="4.5" y="4.5" width="2" height="2" fill="currentColor" />
      {/* Top-right finder pattern */}
      <rect x="24" y="2" width="7" height="7" rx="1" fill="currentColor" />
      <rect x="25.5" y="3.5" width="4" height="4" fill="white" />
      <rect x="26.5" y="4.5" width="2" height="2" fill="currentColor" />
      {/* Bottom-left finder pattern */}
      <rect x="2" y="24" width="7" height="7" rx="1" fill="currentColor" />
      <rect x="3.5" y="25.5" width="4" height="4" fill="white" />
      <rect x="4.5" y="26.5" width="2" height="2" fill="currentColor" />
      {/* Data modules */}
      <rect x="11" y="3" width="2" height="2" />
      <rect x="15" y="3" width="2" height="2" />
      <rect x="19" y="3" width="2" height="2" />
      <rect x="11" y="7" width="2" height="2" />
      <rect x="17" y="7" width="2" height="2" />
      <rect x="3" y="11" width="2" height="2" />
      <rect x="7" y="11" width="2" height="2" />
      <rect x="11" y="11" width="2" height="2" />
      <rect x="15" y="11" width="2" height="2" />
      <rect x="19" y="11" width="2" height="2" />
      <rect x="23" y="11" width="2" height="2" />
      <rect x="27" y="11" width="2" height="2" />
      <rect x="5" y="15" width="2" height="2" />
      <rect x="9" y="15" width="2" height="2" />
      <rect x="13" y="15" width="2" height="2" />
      <rect x="17" y="15" width="2" height="2" />
      <rect x="21" y="15" width="2" height="2" />
      <rect x="25" y="15" width="2" height="2" />
      <rect x="3" y="19" width="2" height="2" />
      <rect x="11" y="19" width="2" height="2" />
      <rect x="15" y="19" width="2" height="2" />
      <rect x="19" y="19" width="2" height="2" />
      <rect x="27" y="19" width="2" height="2" />
      <rect x="11" y="23" width="2" height="2" />
      <rect x="15" y="23" width="2" height="2" />
      <rect x="19" y="23" width="2" height="2" />
      <rect x="23" y="23" width="2" height="2" />
      <rect x="13" y="27" width="2" height="2" />
      <rect x="17" y="27" width="2" height="2" />
      <rect x="21" y="27" width="2" height="2" />
      <rect x="27" y="27" width="2" height="2" />
    </svg>
  </div>
);

interface AuthFormPanelProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  formMaxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  showAppDownload?: boolean;
}

export const AuthFormPanel: React.FC<AuthFormPanelProps> = ({
  children,
  title,
  subtitle,
  formMaxWidth = 'md',
  showAppDownload = true,
}) => {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  };

  return (
    <div className="auth-form-panel p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-white text-slate-800">
      {/* ========================================================
          TOP SECTION: Institutional Accreditation Header
          (Exact right-aligned institutional layout from reference)
      ======================================================== */}
      <div className="text-right pb-4 border-b border-slate-100 flex flex-col items-end select-none">
        <BrandLogo size="auth" showSubtitle={false} linkTo="/" />
        <p className="text-[11px] text-slate-700 font-semibold tracking-tight mt-1 leading-snug">
          (An Autonomous Digital Health Platform Affiliated to Ayushman Bharat Digital Mission)
        </p>
        <p className="text-[10px] text-slate-400 font-medium">
          Aarogya Bhavan, Alandi Road, Pune - 412 105, Maharashtra (India)
        </p>
      </div>

      {/* ========================================================
          MIDDLE SECTION: Form Container (Centered & Responsive)
      ======================================================== */}
      <div className={`w-full ${maxWidthClasses[formMaxWidth]} mx-auto my-auto py-6 sm:py-8`}>
        {/* Optional Section Title and Subtitle */}
        {title && (
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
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
          BOTTOM SECTION: App Download & Security Footer
      ======================================================== */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        {showAppDownload && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#1565c0] mb-1">
                App Download
              </p>
              <GooglePlayBadge />
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-[11px] font-bold text-slate-800 leading-tight">Emergency SOS</p>
                <p className="text-[9px] text-slate-400">Scan QR Code</p>
              </div>
              <QRCodeGraphic />
            </div>
          </div>
        )}

        <div className="text-center text-[10px] text-slate-400 font-medium pt-1">
          AAROVYA Health Grid • Encrypted under ABDM & HIPAA Standards
        </div>
      </div>
    </div>
  );
};
