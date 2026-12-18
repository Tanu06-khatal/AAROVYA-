import React, { useState, useEffect } from 'react';
import { Heart, Activity } from 'lucide-react';
import { UserRole } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface AuthBrandingPanelProps {
  brandingTitle?: string;
  brandingSubtitle?: string;
  role?: UserRole;
}

interface AuthBackgroundImage {
  src: string;
  alt: string;
  objectPosition: string;
}

const AUTH_BACKGROUND_IMAGES: AuthBackgroundImage[] = [
  {
    src: '/assets/auth-slide-hospital.png',
    alt: 'Modern hospital care infrastructure with pulse clipboard, stethoscope, and analytics',
    objectPosition: 'object-center',
  },
  {
    src: '/assets/auth-slide-team.jpg',
    alt: 'Connected healthcare team using cloud clinical dashboard and mobile tracking',
    objectPosition: 'object-top',
  },
  {
    src: '/assets/auth-slide-care.jpg',
    alt: 'Clinician coordinating patient care across tablet, mobile app, and home visits',
    objectPosition: 'object-top',
  },
  {
    src: '/assets/auth-slide-mobile.png',
    alt: 'Digital mobile health locker displaying vital trends and appointments',
    objectPosition: 'object-center',
  },
];

const INITIAL_IMAGE_BY_ROLE: Record<UserRole, number> = {
  patient: 3,
  doctor: 1,
  laboratory: 2,
  admin: 0,
};

const ECG_PATH =
  'M0,24 L42,24 L52,15 L62,33 L72,4 L82,42 L92,19 L102,27 L114,24 L178,24 L188,15 L198,33 L208,4 L218,42 L228,19 L238,27 L250,24 L314,24 L324,15 L334,33 L344,4 L354,42 L364,19 L374,27 L386,24 L450,24 L460,15 L470,33 L480,4 L490,42 L500,19 L510,27 L522,24 L600,24';

export const AuthBrandingPanel: React.FC<AuthBrandingPanelProps> = ({
  brandingTitle = 'Unified Digital Health Locker & Care Coordination',
  brandingSubtitle = 'Store medical records safely, manage doctor visits, track lab reports, and control sharing in one simple platform.',
  role,
}) => {
  const { tr } = useLanguage();
  const [pulseActive, setPulseActive] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    role ? INITIAL_IMAGE_BY_ROLE[role] : 0
  );

  useEffect(() => {
    setActiveIndex(role ? INITIAL_IMAGE_BY_ROLE[role] : 0);
  }, [role]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % AUTH_BACKGROUND_IMAGES.length);
    }, 3800);
    return () => window.clearInterval(interval);
  }, []);

  const panelThemes: Record<
    UserRole,
    {
      bg: string;
      tintOverlay: string;
      bottomGradient: string;
      ecgStroke: string;
      pulseBorder: string;
      accentBar: string;
      glowShadow: string;
    }
  > = {
    patient: {
      bg: 'bg-[#123D2D]',
      tintOverlay: 'bg-[#123D2D]/30',
      bottomGradient: 'from-[#071D15]/95 via-[#0E2E22]/75 to-transparent',
      ecgStroke: '#34D399',
      pulseBorder: 'border-emerald-300/45 hover:border-emerald-300/75',
      accentBar: 'bg-emerald-400',
      glowShadow: '0 18px 42px -12px rgba(16, 185, 129, 0.35)',
    },
    doctor: {
      bg: 'bg-[#102D49]',
      tintOverlay: 'bg-[#102D49]/30',
      bottomGradient: 'from-[#061524]/95 via-[#0B2238]/75 to-transparent',
      ecgStroke: '#38BDF8',
      pulseBorder: 'border-sky-300/45 hover:border-sky-300/75',
      accentBar: 'bg-sky-400',
      glowShadow: '0 18px 42px -12px rgba(56, 189, 248, 0.35)',
    },
    laboratory: {
      bg: 'bg-[#482B18]',
      tintOverlay: 'bg-[#482B18]/30',
      bottomGradient: 'from-[#221208]/95 via-[#3B2111]/75 to-transparent',
      ecgStroke: '#FB923C',
      pulseBorder: 'border-amber-300/45 hover:border-amber-300/75',
      accentBar: 'bg-amber-400',
      glowShadow: '0 18px 42px -12px rgba(251, 146, 60, 0.35)',
    },
    admin: {
      bg: 'bg-[#252044]',
      tintOverlay: 'bg-[#252044]/35',
      bottomGradient: 'from-[#100D22]/95 via-[#1C1736]/75 to-transparent',
      ecgStroke: '#A78BFA',
      pulseBorder: 'border-violet-300/45 hover:border-violet-300/75',
      accentBar: 'bg-violet-400',
      glowShadow: '0 18px 42px -12px rgba(167, 139, 250, 0.35)',
    },
  };

  const defaultTheme = {
    bg: 'bg-[#1E3A8A]',
    tintOverlay: 'bg-[#1E3A8A]/30',
    bottomGradient: 'from-[#0B173D]/95 via-[#162C6B]/75 to-transparent',
    ecgStroke: '#38BDF8',
    pulseBorder: 'border-blue-300/45 hover:border-blue-300/75',
    accentBar: 'bg-sky-400',
    glowShadow: '0 18px 42px -12px rgba(56, 189, 248, 0.35)',
  };

  const currentTheme = role ? panelThemes[role] : defaultTheme;

  return (
    <div
      className={`auth-branding-panel relative flex flex-col justify-end text-white overflow-hidden ${currentTheme.bg}`}
    >
      {/* Full-panel animated 4-image background covering all auth portals (Patient, Doctor, Lab, Admin) */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {AUTH_BACKGROUND_IMAGES.map((img, idx) => {
          const isActive = idx === activeIndex;
          return (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              className={`absolute inset-0 w-full h-full object-cover ${img.objectPosition} select-none transition-all duration-1000 ease-in-out ${
                isActive
                  ? 'opacity-100 scale-100 animate-auth-ken-burns'
                  : 'opacity-0 scale-105'
              }`}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
          );
        })}

        {/* Role-specific tint & top/bottom readability gradients */}
        <div className={`absolute inset-0 ${currentTheme.tintOverlay}`} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/30" />
        <div className={`absolute inset-0 bg-gradient-to-t ${currentTheme.bottomGradient}`} />
      </div>

      {/* Bottom Showcase: Heading, Description & Upgraded Interactive Live Care Pulse */}
      <div className="relative z-10 max-w-xl mx-auto w-full px-7 sm:px-9 lg:px-10 pb-7 sm:pb-9 lg:pb-10 pt-8 space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className={`w-10 h-1 rounded-full ${currentTheme.accentBar}`} />
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {AUTH_BACKGROUND_IMAGES.map((slide, idx) => (
                <span
                  key={slide.src}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    idx === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="text-2xl sm:text-[28px] font-extrabold text-white tracking-tight leading-[1.15] drop-shadow-lg">
            {tr(brandingTitle)}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-100/95 leading-[1.6] max-w-md drop-shadow-sm">
            {tr(brandingSubtitle)}
          </p>
        </div>

        {/* Upgraded Oscilloscope Heartline Card */}
        <button
          type="button"
          onClick={() => setPulseActive((prev) => !prev)}
          aria-pressed={pulseActive}
          title={tr('Click to pause or resume heartline animation')}
          style={{ boxShadow: currentTheme.glowShadow }}
          className={`relative w-full text-left p-4 rounded-2xl bg-slate-950/75 hover:bg-slate-950/85 border-2 backdrop-blur-xl transition-all overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${currentTheme.pulseBorder}`}
        >
          {/* Top accent glow line */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] opacity-80"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${currentTheme.ecgStroke} 50%, transparent 100%)`,
            }}
          />

          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/55 shadow-inner">
                {pulseActive && (
                  <span
                    className="absolute inset-0 rounded-xl border border-rose-400/60 animate-pulse-halo"
                    aria-hidden="true"
                  />
                )}
                <Heart
                  className={`w-4 h-4 text-rose-400 fill-rose-400 ${
                    pulseActive ? 'animate-heartbeat' : ''
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div>
                <span className="text-[14px] font-bold text-white block leading-tight tracking-tight">
                  {tr('AAROVYA Live Care Pulse')}
                </span>
                <span className="text-[11.5px] text-slate-300/95">
                  {tr(
                    pulseActive
                      ? 'Active heartbeat · Click to pause'
                      : 'Paused · Click to resume'
                  )}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-xs font-semibold text-white">
              <span
                className={`w-2 h-2 rounded-full ${
                  pulseActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <Activity className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
              <span>{tr(pulseActive ? 'Live' : 'Paused')}</span>
            </span>
          </div>

          <div
            className="relative w-full h-14 overflow-hidden bg-slate-950/90 rounded-xl border border-white/15 px-2 flex items-center shadow-inner"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '18px 14px',
            }}
          >
            {/* Subtle center reference line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/10"
            />

            {pulseActive && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-28 animate-ecg-scan"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${currentTheme.ecgStroke}33 50%, transparent 100%)`,
                }}
              />
            )}

            <svg
              viewBox="0 0 600 48"
              className="relative z-10 w-full h-full"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d={ECG_PATH}
                stroke={currentTheme.ecgStroke}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.28"
              />
              <path
                d={ECG_PATH}
                stroke={currentTheme.ecgStroke}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={pulseActive ? 'animate-ecg-flow' : ''}
                style={{
                  filter: `drop-shadow(0 0 8px ${currentTheme.ecgStroke})`,
                }}
              />
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
};
