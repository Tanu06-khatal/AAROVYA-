import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  ArrowRight,
  Activity,
  Lock,
  Home,
  CheckCircle2,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

export const AuthEntryPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative w-full min-h-screen min-h-dvh flex flex-col justify-between overflow-x-hidden bg-[#F8FBFA] text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      {/* ========================================================
          BACKGROUND: Gentle Light Healthcare Multi-Tone Gradients
          (#F8FBFA, #EFF7FC, #EDF8F1, #EAF4FC, #FFFFFF)
      ======================================================== */}
      {/* 1. Base soft gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F8FBFA] via-[#EFF7FC] to-[#EDF8F1] pointer-events-none" />

      {/* 2. Soft pastel ambient atmospheric blurs */}
      <div className="absolute -top-32 -left-32 w-[380px] h-[380px] rounded-full bg-[#EAF4FC] blur-[90px] opacity-70 pointer-events-none" />
      <div className="absolute top-1/3 -right-32 w-[400px] h-[400px] rounded-full bg-[#EDF8F1] blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute -bottom-32 left-1/3 w-[360px] h-[360px] rounded-full bg-[#EBF5FB] blur-[90px] opacity-60 pointer-events-none" />

      {/* 3. Subtle medical network grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #0284c7 1px, transparent 1px),
            linear-gradient(to bottom, #0284c7 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* ========================================================
          1. STICKY NAVBAR: Remains sticky at top (position: sticky, top: 0, z-50)
      ======================================================== */}
      <header className="sticky top-0 z-50 w-full h-[68px] sm:h-[76px] lg:h-[88px] xl:h-[92px] flex-shrink-0 px-4 sm:px-8 lg:px-12 flex items-center justify-between border-b border-slate-200/70 bg-white/90 backdrop-blur-md shadow-2xs">
        <div className="flex items-center gap-3">
          <BrandLogo size="navbar" showSubtitle={false} linkTo="/" />
          <div className="hidden md:block pl-3 border-l border-slate-200">
            <span className="text-[10px] font-extrabold tracking-widest text-[#2563eb] uppercase block">
              NATIONAL HEALTH GRID
            </span>
            <span className="text-[11px] text-slate-500 font-medium leading-tight">
              Unified Authentication Gateway
            </span>
          </div>
        </div>

        <div className="flex items-center">
          {/* Return Home link */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200/80 shadow-2xs transition-all duration-150"
            title="Return to Home"
          >
            <Home className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden xs:inline">Home</span>
          </Link>
        </div>
      </header>

      {/* ========================================================
          2. MAIN CONTENT: Compact vertical proportions to eliminate
             unnecessary scrolling on desktop and laptop screens
      ======================================================== */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-5 flex flex-col justify-center items-center min-h-0">
        {/* Welcome Section */}
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-5 lg:mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF7FC] border border-[#BFDBFE] text-[#1E40AF] text-[11px] font-bold uppercase tracking-wider mb-2 shadow-2xs">
            <Activity className="w-3 h-3 text-[#2563EB]" />
            <span>Sovereign Digital Health Ecosystem</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-3.5xl font-black text-slate-900 tracking-tight leading-snug">
            Welcome to <span className="text-[#2563EB]">AAROVYA</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed mt-1.5 max-w-lg mx-auto">
            Your unified digital healthcare ecosystem. Securely access connected healthcare services through one intelligent platform.
          </p>
        </div>

        {/* Dual Cards Grid: User (Mint) vs Administrator (Soft Blue) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          {/* =====================================================
              CARD 1: USER ACCESS CARD (Light Mint/Green Theme)
              Background: #F0F9F3, Accent: Patient Green #2E7D5C
          ===================================================== */}
          <div
            onClick={() => navigate('/auth/user/roles')}
            className="group relative bg-[#F0F9F3] hover:bg-[#ebf7ef] rounded-2xl sm:rounded-3xl border border-[#C8E6D4] hover:border-[#6BBF8A] shadow-md hover:shadow-lg transition-all duration-300 p-5 sm:p-6 lg:p-6 flex flex-col justify-between cursor-pointer overflow-hidden"
          >
            {/* Top mint accent strip */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#2E7D5C] via-[#4B9B6E] to-[#6BBF8A]" />

            <div>
              {/* Badge & Icon Row */}
              <div className="flex items-center justify-between mb-3 sm:mb-3.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-[#C8E6D4] flex items-center justify-center text-[#2E7D5C] shadow-xs group-hover:scale-105 group-hover:bg-[#2E7D5C] group-hover:text-white transition-all duration-200">
                  <Users className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#C8E6D4] text-[#1B5E3A] text-[11px] font-bold tracking-tight shadow-2xs">
                  <CheckCircle2 className="w-3 h-3 text-[#2E7D5C]" />
                  Healthcare Users
                </span>
              </div>

              {/* Title & Description */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2D1E] tracking-tight mb-1">
                User Access
              </h2>
              <p className="text-xs text-[#355342] leading-relaxed font-normal">
                Access the AAROVYA healthcare platform as a Patient, Doctor, or Laboratory Staff member.
              </p>

              {/* Supported Healthcare Roles Preview */}
              <div className="mt-4 pt-3.5 border-t border-[#C8E6D4]/60 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#2E7D5C]">
                  Supported Healthcare Roles:
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#C8E6D4]/70 text-xs text-[#0F2D1E] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#2E7D5C] flex-shrink-0" />
                    <span className="font-bold text-[#0F2D1E]">Patient</span>
                    <span className="text-[#486555] text-[11px] truncate">— Digital Health Locker & Records</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#C8E6D4]/70 text-xs text-[#0F2D1E] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#0288D1] flex-shrink-0" />
                    <span className="font-bold text-[#0F2D1E]">Doctor</span>
                    <span className="text-[#486555] text-[11px] truncate">— Clinical Telemetry & Practice Hub</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#C8E6D4]/70 text-xs text-[#0F2D1E] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#FF6D00] flex-shrink-0" />
                    <span className="font-bold text-[#0F2D1E]">Laboratory Staff</span>
                    <span className="text-[#486555] text-[11px] truncate">— Diagnostic Workflows & Reports</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button: Patient Green Theme #2E7D5C */}
            <div className="mt-5 sm:mt-6 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/user/roles');
                }}
                className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#2E7D5C] hover:bg-[#1B5E3A] active:scale-[0.99] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer"
              >
                <span>Continue as User</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* =====================================================
              CARD 2: ADMINISTRATOR ACCESS CARD (Light Blue Theme)
              Background: #F0F7FC, Accent: Admin Blue #1E3A8A / #1E40AF
          ===================================================== */}
          <div
            onClick={() => navigate('/auth/admin/login')}
            className="group relative bg-[#F0F7FC] hover:bg-[#e8f3fa] rounded-2xl sm:rounded-3xl border border-[#BFDBFE] hover:border-[#60A5FA] shadow-md hover:shadow-lg transition-all duration-300 p-5 sm:p-6 lg:p-6 flex flex-col justify-between cursor-pointer overflow-hidden"
          >
            {/* Top blue accent strip */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]" />

            <div>
              {/* Badge & Icon Row */}
              <div className="flex items-center justify-between mb-3 sm:mb-3.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-[#BFDBFE] flex items-center justify-center text-[#1E40AF] shadow-xs group-hover:scale-105 group-hover:bg-[#1E40AF] group-hover:text-white transition-all duration-200">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#BFDBFE] text-[#1E40AF] text-[11px] font-bold tracking-tight shadow-2xs">
                  <Lock className="w-3 h-3 text-[#1E40AF]" />
                  Restricted Access
                </span>
              </div>

              {/* Title & Description */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight mb-1">
                Administrator Access
              </h2>
              <p className="text-xs text-[#334155] leading-relaxed font-normal">
                Secure access to the AAROVYA National Health Grid Governance Platform.
              </p>

              {/* Governance Capabilities Preview */}
              <div className="mt-4 pt-3.5 border-t border-[#BFDBFE]/60 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#1E40AF]">
                  Governance Clearance Node:
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#BFDBFE]/70 text-xs text-[#0F172A] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#1E40AF] flex-shrink-0" />
                    <span className="font-bold text-[#0F172A]">Platform Governance</span>
                    <span className="text-[#475569] text-[11px] truncate">— System Health & Audit Telemetry</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#BFDBFE]/70 text-xs text-[#0F172A] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#1E40AF] flex-shrink-0" />
                    <span className="font-bold text-[#0F172A]">Provider Verification</span>
                    <span className="text-[#475569] text-[11px] truncate">— Credentialing & Registry Oversight</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-[#BFDBFE]/70 text-xs text-[#0F172A] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#1E40AF] flex-shrink-0" />
                    <span className="font-bold text-[#0F172A]">Security Clearance</span>
                    <span className="text-[#475569] text-[11px] truncate">— Multi-Factor Session Authorization</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button: Administrator Navy Theme #1E3A8A */}
            <div className="mt-5 sm:mt-6 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/admin/login');
                }}
                className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] active:scale-[0.99] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer"
              >
                <span>Continue as Administrator</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================
          3. COMPACT CENTERED FOOTER: Narrower footprint, centered
             horizontally, subtle border-t, reduced vertical padding
      ======================================================== */}
      <footer className="relative z-10 w-full pb-2.5 sm:pb-3 pt-1 px-4">
        <div className="w-full max-w-3xl mx-auto px-4 py-2 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 font-medium gap-1 text-center sm:text-left">
          <div className="flex items-center gap-1.5 justify-center sm:justify-start">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5C]" />
            <span>AAROVYA Health Grid • Encrypted under ABDM & HIPAA Standards</span>
          </div>
          <div className="text-[10px] text-slate-400">
            Zero-Knowledge AES-256 Clinical Architecture
          </div>
        </div>
      </footer>
    </div>
  );
};
