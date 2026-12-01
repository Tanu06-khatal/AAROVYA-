import React from 'react';
import {
  FolderPlus,
  Stethoscope,
  FlaskConical,
  Bot,
  Heart,
  Activity,
  Plus,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

interface AuthBrandingPanelProps {
  brandingTitle?: string;
  brandingSubtitle?: string;
  role?: string;
}

export const AuthBrandingPanel: React.FC<AuthBrandingPanelProps> = ({
  brandingTitle = 'An Intelligent, Unified Healthcare Platform',
  brandingSubtitle = 'Manage your health records, consult doctors, access laboratory reports and receive AI-powered healthcare assistance — all in one place.',
  role,
}) => {
  return (
    <div className="auth-branding-panel relative p-6 sm:p-10 lg:p-12 flex flex-col justify-between text-white selection:bg-[#00BFA6] selection:text-white overflow-hidden">
      {/* Background Architectural Visual: Modern Medical Center & Technology Campus */}
      <img
        src="https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=1600"
        alt="AAROVYA Healthcare Platform & Infrastructure"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 scale-105 hover:scale-100"
      />

      {/* Deep Navy High-Contrast Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#031B30] via-[#031B30]/90 to-[#062B49]/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#031B30]/95 via-[#031B30]/85 to-[#031B30]/40" />

      {/* Soft Teal Lighting & Cyan Radial Highlights */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 85% 20%, rgba(53, 217, 232, 0.16) 0%, transparent 45%),
            radial-gradient(circle at 20% 85%, rgba(0, 191, 166, 0.12) 0%, transparent 45%),
            radial-gradient(circle at 50% 50%, rgba(6, 43, 73, 0.4) 0%, transparent 70%)
          `,
        }}
      />

      {/* Stylized Glowing 3D DNA Helix SVG in Upper-Right Background */}
      <div className="absolute top-12 right-6 lg:right-12 w-48 h-64 pointer-events-none opacity-40">
        <svg viewBox="0 0 100 200" fill="none" className="w-full h-full">
          <path
            d="M20,10 Q50,50 80,10 T20,110 Q50,150 80,110 T20,190"
            stroke="#35D9E8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            className="animate-pulse"
          />
          <path
            d="M80,10 Q50,50 20,10 T80,110 Q50,150 20,110 T80,190"
            stroke="#00BFA6"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {/* Base pair connections */}
          <line x1="28" y1="30" x2="72" y2="30" stroke="#35D9E8" strokeWidth="1" opacity="0.6" />
          <line x1="42" y1="70" x2="58" y2="70" stroke="#35D9E8" strokeWidth="1" opacity="0.6" />
          <line x1="28" y1="130" x2="72" y2="130" stroke="#00BFA6" strokeWidth="1" opacity="0.6" />
          <line x1="42" y1="170" x2="58" y2="170" stroke="#00BFA6" strokeWidth="1" opacity="0.6" />
          {/* Glowing nodes */}
          <circle cx="20" cy="10" r="3" fill="#35D9E8" />
          <circle cx="80" cy="10" r="3" fill="#00BFA6" />
          <circle cx="80" cy="110" r="3" fill="#35D9E8" />
          <circle cx="20" cy="110" r="3" fill="#00BFA6" />
        </svg>
      </div>

      {/* Floating Glowing Cyan Medical Crosses (+) */}
      <div className="absolute top-36 right-24 pointer-events-none hidden sm:block opacity-60">
        <Plus className="w-8 h-8 text-[#35D9E8] drop-shadow-[0_0_12px_rgba(53,217,232,0.8)] animate-pulse" />
      </div>
      <div className="absolute bottom-44 right-16 pointer-events-none hidden lg:block opacity-40">
        <Plus className="w-5 h-5 text-[#00BFA6] drop-shadow-[0_0_8px_rgba(0,191,166,0.8)]" />
      </div>

      {/* ========================================================
          TOP SECTION: Prominent AAROVYA Logo with Tagline
      ======================================================== */}
      <div className="relative z-10 flex flex-col items-start gap-1">
        <BrandLogo size="auth" showSubtitle={false} linkTo="/" />
        <p className="text-xs text-slate-300 font-medium tracking-wide pl-1">
          — Your Unified Digital Health Companion —
        </p>
      </div>

      {/* ========================================================
          MIDDLE SECTION: Core Value Proposition & 4 Feature Cards
      ======================================================== */}
      <div className="relative z-10 max-w-xl space-y-5 my-auto py-6 sm:py-8">
        {/* Category Pill Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00BFA6]/10 border border-[#00BFA6]/30 text-[#35D9E8] text-[11px] font-bold uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#35D9E8] animate-pulse" />
          <span>Intelligent Healthcare Platform</span>
        </div>

        {/* Main Heading with Cyan Highlight */}
        <h1 className="text-2xl sm:text-3xl lg:text-[40px] font-black text-white tracking-tight leading-[1.15]">
          An Intelligent,<br />
          Unified <span className="text-[#35D9E8] drop-shadow-[0_0_20px_rgba(53,217,232,0.4)]">Healthcare</span><br />
          Platform
        </h1>

        {/* Supporting Description */}
        <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed font-normal max-w-lg">
          {brandingSubtitle}
        </p>

        {/* 4 Feature Highlights in 2x2 Grid */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Feature 1: Digital Health Locker */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#062B49]/50 backdrop-blur-md border border-[#00BFA6]/25 hover:border-[#00BFA6]/60 hover:bg-[#062B49]/70 transition-all duration-200 group">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-[#35D9E8] flex-shrink-0 group-hover:scale-105 transition-transform">
              <FolderPlus className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs tracking-tight">
                Digital Health Locker
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Securely store and access personal medical records.
              </p>
            </div>
          </div>

          {/* Feature 2: Online Consultation */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#062B49]/50 backdrop-blur-md border border-[#00BFA6]/25 hover:border-[#00BFA6]/60 hover:bg-[#062B49]/70 transition-all duration-200 group">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-[#35D9E8] flex-shrink-0 group-hover:scale-105 transition-transform">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs tracking-tight">
                Online Consultation
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Connect patients with verified doctors.
              </p>
            </div>
          </div>

          {/* Feature 3: Lab Reports & Tests */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#062B49]/50 backdrop-blur-md border border-[#00BFA6]/25 hover:border-[#00BFA6]/60 hover:bg-[#062B49]/70 transition-all duration-200 group">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-[#35D9E8] flex-shrink-0 group-hover:scale-105 transition-transform">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs tracking-tight">
                Lab Reports & Tests
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Access and manage diagnostic reports.
              </p>
            </div>
          </div>

          {/* Feature 4: AI Health Assistant */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#062B49]/50 backdrop-blur-md border border-[#00BFA6]/25 hover:border-[#00BFA6]/60 hover:bg-[#062B49]/70 transition-all duration-200 group">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-[#35D9E8] flex-shrink-0 group-hover:scale-105 transition-transform">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs tracking-tight">
                AI Health Assistant
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Get intelligent assistance through the healthcare knowledge platform.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          BOTTOM SECTION: Medical Technology Graphic & Glowing ECG Pulse
      ======================================================== */}
      <div className="relative z-10 pt-2 pb-1">
        {/* Holographic Vitals Teaser Badge (Ref 1 Style) */}
        <div className="flex items-center justify-between pb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#062B49]/70 backdrop-blur-md border border-teal-500/30 text-xs">
            <Heart className="w-3.5 h-3.5 text-[#F5222D] fill-[#F5222D] animate-ping" />
            <span className="font-mono font-bold text-white">72 bpm</span>
            <span className="w-px h-3 bg-teal-500/30" />
            <Activity className="w-3.5 h-3.5 text-[#35D9E8]" />
            <span className="text-[11px] text-slate-300 font-medium">Vitals Monitored</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-teal-300/80 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
            <span>Unified Health Grid Active</span>
          </div>
        </div>

        {/* Glowing ECG Pulse Line SVG */}
        <div className="w-full h-8 overflow-hidden pointer-events-none">
          <svg
            viewBox="0 0 600 40"
            className="w-full h-full text-[#35D9E8]"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0,20 L180,20 L190,12 L198,28 L206,8 L214,32 L222,18 L230,22 L240,20 L380,20 L390,12 L398,28 L406,6 L414,34 L422,16 L430,22 L440,20 L600,20"
              stroke="#35D9E8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                filter: 'drop-shadow(0 0 6px rgba(53, 217, 232, 0.8))',
              }}
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
