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
    <div className="relative w-full min-h-screen min-h-dvh flex flex-col justify-between bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#F5F3FF] text-textPrimary overflow-x-clip">
      {/* Subtle Ambient Background Decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-200/25 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-violet-200/25 blur-3xl" />
      </div>

      {/* Top Navbar (78px full-width with large top-left logo) */}
      <header className="sticky top-0 z-40 w-full h-[78px] pl-3 sm:pl-6 pr-4 sm:pr-8 flex items-center justify-between border-b-2 border-slate-300 border-t-[3px] border-t-primary bg-white/95 backdrop-blur-md shadow-card">
        <div className="flex items-center gap-3.5">
          <BrandLogo size="navbar" showSubtitle={false} linkTo="/" />
          <div className="hidden md:block pl-3.5 border-l-2 border-slate-300">
            <span className="text-[15.5px] font-bold text-textPrimary block leading-tight">
              {tr('AAROVYA Access Gateway')}
            </span>
            <span className="text-[13px] text-textSecondary">
              {tr('Digital Health Locker & Care Platform')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageSelector compact={true} />
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14.5px] font-semibold text-textPrimary hover:bg-slate-100 border-2 border-slate-300 bg-white transition-colors"
          >
            <Home className="w-4 h-4 text-textSecondary" aria-hidden="true" />
            <span>{t('home')}</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 flex flex-col justify-center gap-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-blue-200 text-primary text-[13.5px] font-bold shadow-xs">
            <HeartPulse className="w-4 h-4 text-rose-500 animate-heartbeat" aria-hidden="true" />
            <span>{tr('Choose Your Sign-In Portal')}</span>
          </div>
          <h1 className="type-selection-heading sm:text-4xl font-extrabold tracking-tight">
            {t('choosePortalAccess')}
          </h1>
          <p className="text-base text-textSecondary">
            {t('chooseSignInSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 xl:gap-8 items-stretch">
          {/* Card 1: User Access (Green) */}
          <div
            onClick={() => navigate('/auth/user/roles')}
            className="group cursor-pointer bg-gradient-to-b from-[#F2FBF6] to-white rounded-2xl border-2 border-[#A7D7BE] hover:border-[#16734F] shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-2 bg-[#16734F]" />

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#E8F5EE] border-2 border-[#A7D7BE] flex items-center justify-center text-[#16734F] transition-transform duration-200 group-hover:scale-105">
                  <Users className="w-7 h-7" aria-hidden="true" />
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#E8F5EE] border border-[#A7D7BE] text-[#123D2D] text-[13px] font-bold">
                  {tr('Healthcare Portals')}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-textPrimary">{t('roleBasedSelection')}</h2>
                <p className="text-[15px] text-textSecondary mt-1.5 leading-relaxed">
                  {tr('Select Patient, Doctor, or Laboratory Staff to open your dedicated portal sign-in and account registration.')}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#16734F] flex-shrink-0" />
                  <span className="font-bold">{tr('Patient')}</span>
                  <span className="text-textSecondary">— {tr('Health records & appointments')}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#0369A1] flex-shrink-0" />
                  <span className="font-bold">{tr('Doctor')}</span>
                  <span className="text-textSecondary">— {tr('Patient visits & prescriptions')}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#C2410C] flex-shrink-0" />
                  <span className="font-bold">{tr('Laboratory Staff')}</span>
                  <span className="text-textSecondary">— {tr('Test orders & lab reports')}</span>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/user/roles');
                }}
                className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#16734F] hover:bg-[#125C40] text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#16734F]"
              >
                <span>{t('continueRoleSelection')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Card 2: Administrator Access (Royal Violet) */}
          <div
            onClick={() => navigate('/auth/admin/login')}
            className="group cursor-pointer bg-gradient-to-b from-[#F5F3FF] to-white rounded-2xl border-2 border-[#C4B5FD] hover:border-[#6D28D9] shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-2 bg-[#6D28D9]" />

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] border-2 border-[#C4B5FD] flex items-center justify-center text-[#6D28D9] transition-transform duration-200 group-hover:scale-105">
                  <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#EDE9FE] border border-[#C4B5FD] text-[#252044] text-[13px] font-bold">
                  {tr('Authorized Staff Only')}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-textPrimary">{t('adminAccess')}</h2>
                <p className="text-[15px] text-textSecondary mt-1.5 leading-relaxed">
                  {tr('Sign in to manage user accounts, approve doctors and laboratories, and review system activity.')}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Account Management')}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Doctor & Lab Verification')}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[15px] text-textPrimary">
                  <span className="w-3 h-3 rounded-full bg-[#6D28D9] flex-shrink-0" />
                  <span className="font-bold">{tr('Audit Logs & Settings')}</span>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/auth/admin/login');
                }}
                className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6D28D9]"
              >
                <span>{t('continueAdmin')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full border-t border-slate-300 bg-white px-4 py-3.5 text-center text-[13px] text-textSecondary">
        {tr('AAROVYA — Digital Health Locker & Care Coordination Platform')}
      </footer>
    </div>
  );
};
