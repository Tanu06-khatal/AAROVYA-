import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, ShieldCheck, ArrowRight, Home, HeartPulse } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { LanguageSelector } from '../../components/common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';

export const AuthEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, tr } = useLanguage();

  return (
    <div className="relative w-full min-h-screen min-h-dvh flex flex-col justify-between bg-[#F8FBFF] text-textPrimary overflow-x-clip">
      {/* Matching Blurred Modern Hospital Corridor Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src="/assets/hero-hospital-bg.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-right scale-[1.03] select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/82 to-[#DBEAFE]/30" />
        <div className="absolute inset-y-0 left-0 hidden w-1/2 overflow-hidden sm:block">
          <img
            src="/assets/hero-hospital-bg.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-y-0 left-0 h-full w-full object-cover object-right select-none"
            style={{ width: '200%', maxWidth: 'none', transform: 'scaleX(-1) scale(1.03)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/82 to-[#DBEAFE]/30" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/75" />
      </div>

      {/* Compact Top Navbar matching landing page */}
      <header className="sticky top-0 z-40 w-full h-[60px] pl-3 sm:pl-6 pr-4 sm:pr-6 flex items-center justify-between border-b border-slate-300 border-t-[3px] border-t-primary bg-white/95 backdrop-blur-md shadow-xs">
        <div className="flex items-center gap-3">
          <BrandLogo size="navbar" showSubtitle={false} linkTo="/" />
          <div className="hidden md:block pl-3 border-l-2 border-slate-300">
            <span className="text-[14.5px] font-bold text-textPrimary block leading-tight">
              {tr('AAROVYA Access Gateway')}
            </span>
            <span className="text-[12px] text-textSecondary">
              {tr('Digital Health Locker & Care Platform')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSelector compact={true} />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-semibold text-textPrimary hover:bg-slate-100 border border-slate-300 bg-white transition-colors"
          >
            <Home className="w-4 h-4 text-textSecondary" aria-hidden="true" />
            <span>{t('home')}</span>
          </Link>
        </div>
      </header>

      {/* Main Content — Compact Spacing */}
      <main className="relative z-10 flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col justify-center gap-5">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-blue-200 text-primary text-[12.5px] font-bold shadow-xs">
            <HeartPulse className="w-3.5 h-3.5 text-rose-500 animate-heartbeat" aria-hidden="true" />
            <span>{tr('Choose Your Sign-In Portal')}</span>
          </div>
          <h1 className="type-selection-heading sm:text-3xl font-extrabold tracking-tight">
            {t('choosePortalAccess')}
          </h1>
          <p className="text-sm sm:text-[15px] text-textSecondary">
            {t('chooseSignInSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Card 1: User Access (Green) */}
          <div
            onClick={() => navigate('/auth/user/roles')}
            className="group cursor-pointer bg-white/95 backdrop-blur-sm rounded-2xl border-2 border-[#A7D7BE] hover:border-[#16734F] shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-[#16734F]" />

            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[#E8F5EE] border border-[#A7D7BE] flex items-center justify-center text-[#16734F] transition-transform duration-200 group-hover:scale-105">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#E8F5EE] border border-[#A7D7BE] text-[#123D2D] text-[12px] font-bold">
                  {tr('Healthcare Portals')}
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-textPrimary">{t('roleBasedSelection')}</h2>
                <p className="text-sm text-textSecondary mt-1 leading-snug">
                  {tr('Select Patient, Doctor, or Laboratory Staff to open your dedicated portal sign-in and account registration.')}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16734F] flex-shrink-0" />
                  <span className="font-bold">{tr('Patient')}</span>
                  <span className="text-textSecondary">— {tr('Health records & appointments')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0369A1] flex-shrink-0" />
                  <span className="font-bold">{tr('Doctor')}</span>
                  <span className="text-textSecondary">— {tr('Patient visits & prescriptions')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#426E78] flex-shrink-0" />
                  <span className="font-bold">{tr('Laboratory Staff')}</span>
                  <span className="text-textSecondary">— {tr('Test orders & lab reports')}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/user/roles');
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#16734F] hover:bg-[#125C40] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#16734F]"
              >
                <span>{t('continueRoleSelection')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Card 2: Administrator Access (Royal Violet) */}
          <div
            onClick={() => navigate('/auth/admin/login')}
            className="group cursor-pointer bg-white/95 backdrop-blur-sm rounded-2xl border-2 border-[#C4B5FD] hover:border-[#6D28D9] shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-[#6D28D9]" />

            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] border border-[#C4B5FD] flex items-center justify-center text-[#6D28D9] transition-transform duration-200 group-hover:scale-105">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EDE9FE] border border-[#C4B5FD] text-[#252044] text-[12px] font-bold">
                  {tr('Authorized Staff Only')}
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-textPrimary">{t('adminAccess')}</h2>
                <p className="text-sm text-textSecondary mt-1 leading-snug">
                  {tr('Sign in to manage user accounts, approve doctors and laboratories, and review system activity.')}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Account Management')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Doctor & Lab Verification')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-textPrimary">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Audit Logs & Settings')}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/admin/login');
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6D28D9]"
              >
                <span>{t('continueAdmin')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full border-t border-slate-200 bg-white/95 px-4 py-2.5 text-center text-xs text-textSecondary">
        {tr('AAROVYA — Digital Health Locker & Care Coordination Platform')}
      </footer>
    </div>
  );
};
