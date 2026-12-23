import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Stethoscope,
  FlaskConical,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { LanguageSelector } from '../../components/common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';
import { RegularUserRole } from '../../types';

interface RoleOption {
  id: RegularUserRole;
  label: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: React.ReactNode;
  accentBar: string;
  cardBorder: string;
  cardBgTint: string;
  iconBox: string;
  badgeClass: string;
  checkColor: string;
  btnClass: string;
}

const roleOptions: RoleOption[] = [
  {
    id: 'patient',
    label: 'Patient',
    subtitle: 'Personal Health Locker',
    description:
      'Store medical records, view lab reports and prescriptions, book visits, and control sharing.',
    highlights: ['Health Locker & Medical Timeline', 'Appointments & Medicine Reminders', 'Consent & Emergency QR'],
    icon: <User className="w-7 h-7" aria-hidden="true" />,
    accentBar: 'bg-[#16734F]',
    cardBorder: 'border-2 border-[#A7D7BE] hover:border-[#16734F]',
    cardBgTint: 'from-[#F2FBF6] to-white',
    iconBox: 'bg-[#E8F5EE] border-2 border-[#A7D7BE] text-[#16734F]',
    badgeClass: 'bg-[#E8F5EE] text-[#123D2D] border-[#A7D7BE]',
    checkColor: 'text-[#16734F]',
    btnClass: 'bg-[#16734F] hover:bg-[#125C40] focus-visible:ring-[#16734F]',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    subtitle: 'Clinical Workspace',
    description:
      'Review approved patient records, manage daily appointments, write clinical notes, and send prescriptions.',
    highlights: ['Schedule & Patient Visits', 'Approved Health Records', 'Prescriptions & Lab Orders'],
    icon: <Stethoscope className="w-7 h-7" aria-hidden="true" />,
    accentBar: 'bg-[#0369A1]',
    cardBorder: 'border-2 border-[#9AD0EC] hover:border-[#0369A1]',
    cardBgTint: 'from-[#F0F9FF] to-white',
    iconBox: 'bg-[#E0F2FE] border-2 border-[#9AD0EC] text-[#0369A1]',
    badgeClass: 'bg-[#E0F2FE] text-[#102D49] border-[#9AD0EC]',
    checkColor: 'text-[#0369A1]',
    btnClass: 'bg-[#0369A1] hover:bg-[#075985] focus-visible:ring-[#0369A1]',
  },
  {
    id: 'laboratory',
    label: 'Laboratory Staff',
    subtitle: 'Diagnostic Operations',
    description:
      'Manage incoming lab test orders, track sample progress, verify test values, and upload patient reports.',
    highlights: ['Diagnostic Order Queue', 'Sample & Testing Status', 'Verify & Upload Lab Reports'],
    icon: <FlaskConical className="w-7 h-7" aria-hidden="true" />,
    accentBar: 'bg-[#426E78]',
    cardBorder: 'border-2 border-[#B7D2D5] hover:border-[#426E78]',
    cardBgTint: 'from-[#EEF6F6] to-white',
    iconBox: 'bg-[#E8F2F2] border-2 border-[#B7D2D5] text-[#426E78]',
    badgeClass: 'bg-[#E8F2F2] text-[#244C5A] border-[#B7D2D5]',
    checkColor: 'text-[#426E78]',
    btnClass: 'bg-[#426E78] hover:bg-[#32606B] focus-visible:ring-[#426E78]',
  },
];

export const UserRolePage: React.FC = () => {
  const navigate = useNavigate();
  const { t, tr } = useLanguage();

  const handleRoleSelect = (roleId: RegularUserRole) => {
    navigate(`/auth/user/login/${roleId}`);
  };

  return (
    <div className="relative w-full min-h-screen min-h-dvh flex flex-col justify-between bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#ECFDF5] text-textPrimary overflow-x-clip">
      {/* Matching Symmetrical Hospital Background */}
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

      <header className="sticky top-0 z-40 w-full h-[78px] pl-3 sm:pl-6 pr-4 sm:pr-8 flex items-center justify-between border-b-2 border-slate-300 border-t-[3px] border-t-primary bg-white/95 backdrop-blur-md shadow-card">
        <div className="flex items-center gap-3.5">
          <BrandLogo size="navbar" showSubtitle={false} linkTo="/" />
          <div className="hidden md:block pl-3.5 border-l-2 border-slate-300">
            <span className="text-[15.5px] font-bold text-textPrimary block leading-tight">
              {tr('Role Selection')}
            </span>
            <span className="text-[13px] text-textSecondary">
              {tr('Choose your healthcare portal')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageSelector compact={true} />
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14.5px] font-semibold text-textPrimary hover:bg-slate-100 border-2 border-slate-300 bg-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-textSecondary" aria-hidden="true" />
            <span>{t('backAccessSelection')}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 flex flex-col justify-center gap-8">
        {/* Top Heading + Animated ECG Accent Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-blue-200 text-primary text-[13.5px] font-bold shadow-xs">
            <HeartPulse className="w-4 h-4 text-rose-500 animate-heartbeat" aria-hidden="true" />
            <span>{tr('AAROVYA Healthcare Access Portals')}</span>
          </div>
          <h1 className="type-selection-heading sm:text-4xl font-extrabold tracking-tight">
            {t('selectHealthcareRole')}
          </h1>
          <p className="text-base text-textSecondary max-w-xl mx-auto">
            {tr('Choose your portal below to open your dedicated sign-in screen and workspace.')}
          </p>
        </div>

        {/* Interactive 3-Column Full-Width Role Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8 items-stretch">
          {roleOptions.map((role) => {
            const isLab = role.id === 'laboratory';
            return (
            <div
              key={role.id}
              onClick={() => handleRoleSelect(role.id)}
              role={isLab ? 'button' : undefined}
              tabIndex={isLab ? 0 : undefined}
              onKeyDown={
                isLab
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRoleSelect(role.id);
                      }
                    }
                  : undefined
              }
              className={
                isLab
                  ? 'landing-lab-staff-card group cursor-pointer rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden'
                  : `group cursor-pointer bg-gradient-to-b ${role.cardBgTint} rounded-2xl ${role.cardBorder} shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden`
              }
            >
              {!isLab && <div className={`absolute top-0 inset-x-0 h-2 ${role.accentBar}`} />}

              <div className="space-y-5 pt-1">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={
                      isLab
                        ? 'landing-lab-staff-icon w-14 h-14 rounded-2xl flex items-center justify-center'
                        : `w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${role.iconBox}`
                    }
                  >
                    {role.icon}
                  </div>
                  <span
                    className={
                      isLab
                        ? 'landing-lab-staff-badge px-3.5 py-1.5 rounded-full'
                        : `px-3.5 py-1.5 rounded-full border text-[13px] font-bold ${role.badgeClass}`
                    }
                  >
                    {tr(role.subtitle)}
                  </span>
                </div>

                <div>
                  <h2 className={isLab ? 'landing-lab-staff-heading' : 'text-2xl font-bold text-textPrimary'}>
                    {tr(role.label)}
                  </h2>
                  <p
                    className={
                      isLab
                        ? 'landing-lab-staff-desc mt-2'
                        : 'text-[15px] text-textSecondary mt-2 leading-relaxed'
                    }
                  >
                    {tr(role.description)}
                  </p>
                </div>

                <ul
                  className={
                    isLab
                      ? 'landing-lab-staff-divider pt-4 border-t space-y-2.5'
                      : 'pt-4 border-t border-slate-200/90 space-y-2.5'
                  }
                >
                  {role.highlights.map((item) => (
                    <li
                      key={item}
                      className={`flex items-center gap-2.5 text-[14.5px] font-medium ${
                        isLab ? 'text-[#142B32]' : 'text-textPrimary'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 flex-shrink-0 ${
                          isLab ? 'landing-lab-staff-check' : role.checkColor
                        }`}
                        aria-hidden="true"
                      />
                      <span>{tr(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelect(role.id);
                  }}
                  className={
                    isLab
                      ? 'landing-lab-staff-btn w-full min-h-[48px] py-3 px-4 rounded-xl flex items-center justify-center gap-2'
                      : `w-full min-h-[48px] py-3 px-4 rounded-xl ${role.btnClass} text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`
                  }
                >
                  <span>{tr(`Continue as ${role.label}`)}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </div>
            </div>
            );
          })}
        </div>

        {/* Bottom Info Strip filling viewport purposefully */}
        <div className="bg-white/90 border-2 border-slate-200 rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3 text-sm sm:text-[15px] text-textPrimary font-medium">
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-primary flex-shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <span>{tr('Each role opens a separate workspace tailored to its permissions and daily tasks.')}</span>
          </div>
          <div className="w-full sm:w-56 h-7 overflow-hidden flex-shrink-0">
            <svg viewBox="0 0 320 32" className="w-full h-full" fill="none" preserveAspectRatio="none">
              <path
                d="M0,16 L80,16 L92,8 L102,24 L112,4 L122,28 L132,12 L142,19 L154,16 L230,16 L242,8 L252,24 L262,5 L272,26 L282,13 L320,16"
                stroke="#2563EB"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-ecg-flow"
              />
            </svg>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full border-t border-slate-300 bg-white px-4 py-3.5 text-center text-[13px] text-textSecondary">
        {tr('AAROVYA — Digital Health Locker & Care Coordination Platform')}
      </footer>
    </div>
  );
};
