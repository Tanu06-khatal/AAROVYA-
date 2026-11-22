import React from 'react';
import { ShieldCheck, Lock, Activity, QrCode } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

// Browser SVG Icons matching reference screenshot
export const ChromeIcon: React.FC = () => (
  <svg className="w-3.5 h-3.5 inline-block flex-shrink-0" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#fff" />
    <path d="M12 2C6.48 2 2 6.48 2 12c0 .34.02.67.05 1H7.5c.66-2.35 2.88-4 5.5-4h8.87C20.65 4.93 16.71 2 12 2z" fill="#EA4335" />
    <path d="M13 9c-2.62 0-4.84 1.65-5.5 4H2.05C2.65 17.58 6.55 21.17 11.35 21.92l2.75-4.76c-.67-.37-1.19-.95-1.5-1.66H7.25c-.16-.8-.16-2.2.25-2.5L13 9z" fill="#34A853" />
    <path d="M12 22c5.52 0 10-4.48 10-10 0-1.03-.16-2.03-.45-2.97h-5.5c.6.77.95 1.82.95 2.97 0 2.76-2.24 5-5 5H9.5l2.5 5z" fill="#FBBC05" />
    <circle cx="12" cy="12" r="4.2" fill="#4285F4" />
    <circle cx="12" cy="12" r="3.2" fill="#fff" />
    <circle cx="12" cy="12" r="2.4" fill="#1A73E8" />
  </svg>
);

export const FirefoxIcon: React.FC = () => (
  <svg className="w-3.5 h-3.5 inline-block flex-shrink-0" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#0060DF" />
    <path d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8c1.85 0 3.55-.63 4.9-1.69-2.58.21-4.75-1.57-4.9-4.06.88.47 1.88.66 2.87.52-2.12-1.38-2.82-4.14-1.57-6.32C12.87 9.17 14.4 10 16.09 10c.05-.33.08-.66.08-1 0-2.76-2.24-5-5-5z" fill="#FF7139" />
    <path d="M17.5 7.5c-.83 0-1.5.67-1.5 1.5 0 .28.08.54.21.76-1.31-.22-2.31-1.35-2.31-2.73 0-1.52 1.23-2.75 2.75-2.75.28 0 .54.04.79.12C16.83 3.56 15.5 3 14 3c-4.97 0-9 4.03-9 9 0 4.97 4.03 9 9 9 4.97 0 9-4.03 9-9 0-1.89-.58-3.64-1.58-5.1-.38.93-1.07 1.6-1.92 1.6z" fill="#FF9400" />
  </svg>
);

export const EdgeIcon: React.FC = () => (
  <svg className="w-3.5 h-3.5 inline-block flex-shrink-0" viewBox="0 0 24 24" fill="none">
    <path d="M21.5 13.5C21.2 18.2 17.3 22 12.5 22 7.8 22 4 18.2 4 13.5 4 8.8 7.8 5 12.5 5c1.2 0 2.4.2 3.4.7-.6.9-1.4 1.6-2.3 2.1-.4-.2-.7-.3-1.1-.3-2.8 0-5 2.2-5 5 0 2.8 2.2 5 5 5 2.1 0 3.9-1.3 4.6-3.2-.8.5-1.7.7-2.6.7-1.7 0-3-1.3-3-3 0-1.7 1.3-3 3-3 1.9 0 3.5 1.2 4.1 2.9.6.1 1.3.4 1.9.8v-.3z" fill="#0078D7" />
    <path d="M12.5 2C7.3 2 3 6.3 3 11.5c0 1.2.2 2.3.6 3.3.8-1.5 2.2-2.6 3.9-3 0-.3-.1-.5-.1-.8 0-3.3 2.7-6 6-6 1.8 0 3.4.8 4.5 2.1.8-.7 1.8-1.2 2.9-1.5C18.9 3.5 15.9 2 12.5 2z" fill="#00A88F" />
    <path d="M21.9 12.1C21.7 8.2 18.6 5 14.8 5c-1 0-1.9.2-2.8.6 1 .9 1.7 2.1 2 3.4 1.9.1 3.5 1.4 4 3.1h3.9z" fill="#00C7F2" />
  </svg>
);

interface AuthBrandingPanelProps {
  brandingTitle?: string;
  brandingSubtitle?: string;
  role?: string;
}

export const AuthBrandingPanel: React.FC<AuthBrandingPanelProps> = ({
  brandingTitle = 'Unified Healthcare Grid & Digital Health Locker',
  brandingSubtitle = 'National clinical coordination platform connecting citizens, certified physicians, and accredited diagnostic laboratories with sovereign consent.',
  role,
}) => {
  return (
    <div className="auth-branding-panel relative p-6 sm:p-10 lg:p-12 flex flex-col justify-between text-white selection:bg-blue-500 selection:text-white">
      {/* Background Architectural Visual: Grand Modern Medical Center / Campus */}
      <img
        src="https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=1600"
        alt="AAROVYA Healthcare Grid & Medical Infrastructure"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 scale-105 hover:scale-100"
      />

      {/* Layered High-Contrast Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/75 to-slate-900/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent" />

      {/* ========================================================
          TOP SECTION: Accreditation & Operational Status Badges
      ======================================================== */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        {/* Logo in top left for mobile & tablet (also visible on desktop) */}
        <div className="flex items-center gap-2">
          <BrandLogo size="auth" showSubtitle={false} linkTo="/" />
        </div>

        {/* ABDM & Status Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/15 text-white text-xs font-semibold shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>ABDM Compliant • National Health Grid</span>
        </div>
      </div>

      {/* ========================================================
          MIDDLE SECTION: Core Value Proposition & Healthcare Highlights
      ======================================================== */}
      <div className="relative z-10 max-w-xl space-y-4 my-auto py-6 sm:py-8">
        <div className="inline-block px-2.5 py-1 rounded-md bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
          Enterprise Health Governance
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
          {brandingTitle}
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
          {brandingSubtitle}
        </p>

        {/* 4 Feature Badges with High Visual Contrast */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-200">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="font-medium text-[11px] sm:text-xs">Sovereign Patient Consent</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <Lock className="w-4 h-4 text-sky-400 flex-shrink-0" />
            <span className="font-medium text-[11px] sm:text-xs">Zero-Knowledge AES-256</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <Activity className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="font-medium text-[11px] sm:text-xs">Unified Clinical Telemetry</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <QrCode className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span className="font-medium text-[11px] sm:text-xs">Instant Emergency QR SOS</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          BOTTOM SECTION: Solid Navy Banner & Site Compatibility Bar
          (Directly inspired by reference screenshot)
      ======================================================== */}
      <div className="relative z-10 pt-4 space-y-3">
        {/* Navy Institutional Box */}
        <div className="bg-[#141b3d] text-white px-5 py-3.5 rounded-xl shadow-2xl border border-white/15 inline-block max-w-md">
          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none">
            AAROVYA
          </h3>
          <p className="text-xs text-slate-300 font-medium mt-1 leading-snug">
            National Digital Health Locker & Healthcare Network
          </p>
        </div>

        {/* Site Compatibility Bar */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-300 font-normal pt-1">
          <span className="text-slate-400 font-medium">Site Compatible -</span>
          <div className="inline-flex items-center gap-1">
            <ChromeIcon />
            <span>Google Chrome 70+ ,</span>
          </div>
          <div className="inline-flex items-center gap-1">
            <FirefoxIcon />
            <span>Firefox 65+ ,</span>
          </div>
          <div className="inline-flex items-center gap-1">
            <EdgeIcon />
            <span>Microsoft Edge 89+</span>
          </div>
        </div>
      </div>
    </div>
  );
};
