import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Stethoscope, Building2, ArrowRight, ArrowLeft, Heart, Activity, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

interface RoleOption {
  id: 'patient' | 'doctor' | 'laboratory';
  label: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  cardBg: string;
  cardBorder: string;
  cardHoverBorder: string;
  iconBg: string;
  iconColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  roleFeature: string;
  btnBg: string;
  btnHoverBg: string;
  accentStrip: string;
}

const roleOptions: RoleOption[] = [
  {
    id: 'patient',
    label: 'Patient',
    subtitle: 'Digital Health Locker',
    description: 'Access personal health records, medical history, prescriptions, appointments, and healthcare services.',
    icon: <User className="w-6 h-6" />,
    cardBg: 'bg-[#F0F9F3]',
    cardBorder: 'border-[#C8E6D4]',
    cardHoverBorder: 'hover:border-[#6BBF8A]',
    iconBg: 'bg-white border-[#C8E6D4] group-hover:bg-[#2E7D5C] group-hover:text-white',
    iconColor: 'text-[#2E7D5C]',
    badgeBg: 'bg-white',
    badgeText: 'text-[#1B5E3A]',
    badgeBorder: 'border-[#C8E6D4]',
    roleFeature: 'Encrypted Personal EHR & QR Emergency',
    btnBg: 'bg-[#2E7D5C]',
    btnHoverBg: 'hover:bg-[#1B5E3A]',
    accentStrip: 'bg-gradient-to-r from-[#2E7D5C] to-[#6BBF8A]',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    subtitle: 'Physician Practice & Clinical Management',
    description: 'Access clinical tools, patient-related services, consultations, and medical workflows.',
    icon: <Stethoscope className="w-6 h-6" />,
    cardBg: 'bg-[#F0F8FD]',
    cardBorder: 'border-[#B3E5FC]',
    cardHoverBorder: 'hover:border-[#4FC3F7]',
    iconBg: 'bg-white border-[#B3E5FC] group-hover:bg-[#0288D1] group-hover:text-white',
    iconColor: 'text-[#0288D1]',
    badgeBg: 'bg-white',
    badgeText: 'text-[#01579B]',
    badgeBorder: 'border-[#B3E5FC]',
    roleFeature: 'Clinical Telemetry & Prescription Orders',
    btnBg: 'bg-[#0288D1]',
    btnHoverBg: 'hover:bg-[#0277BD]',
    accentStrip: 'bg-gradient-to-r from-[#0288D1] to-[#4FC3F7]',
  },
  {
    id: 'laboratory',
    label: 'Laboratory Staff',
    subtitle: 'Diagnostic Testing & Laboratory Management',
    description: 'Access laboratory services, diagnostic workflows, test management, and reports.',
    icon: <Building2 className="w-6 h-6" />,
    cardBg: 'bg-[#FFF9F5]',
    cardBorder: 'border-[#FFD6B5]',
    cardHoverBorder: 'hover:border-[#FF914D]',
    iconBg: 'bg-white border-[#FFD6B5] group-hover:bg-[#FF6D00] group-hover:text-white',
    iconColor: 'text-[#FF6D00]',
    badgeBg: 'bg-white',
    badgeText: 'text-[#BF360C]',
    badgeBorder: 'border-[#FFD6B5]',
    roleFeature: 'NABL Diagnostic Workflows & Reports',
    btnBg: 'bg-[#FF6D00]',
    btnHoverBg: 'hover:bg-[#E65100]',
    accentStrip: 'bg-gradient-to-r from-[#FF6D00] to-[#FF914D]',
  },
];

export const UserRolePage: React.FC = () => {
  const navigate = useNavigate();

  const handleRoleSelect = (roleId: string) => {
    navigate(`/auth/user/login/${roleId}`);
  };

  return (
    <div className="relative w-full min-h-screen min-h-dvh flex flex-col justify-between overflow-x-clip bg-[#F8FBFA] text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F8FBFA] via-[#EFF7FC] to-[#EDF8F1] pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-[#EAF4FC] blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute top-1/3 -right-32 w-[450px] h-[450px] rounded-full bg-[#EDF8F1] blur-[110px] opacity-70 pointer-events-none" />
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

      {/* Global Sticky Navbar: Permanently visible at top while scrolling */}
      <header className="sticky top-0 z-50 w-full h-[68px] sm:h-[76px] lg:h-[88px] xl:h-[92px] flex-shrink-0 px-6 sm:px-10 lg:px-16 flex items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-2xs select-none">
        <div className="flex items-center gap-3">
          <BrandLogo size="navbar" showSubtitle={false} linkTo="/" />
          <div className="hidden md:block pl-3 border-l border-slate-200">
            <span className="text-[10px] font-extrabold tracking-widest text-[#2563eb] uppercase block leading-tight">
              NATIONAL HEALTH GRID
            </span>
            <span className="text-[11px] text-slate-500 font-medium leading-tight">
              Role Verification Gateway
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate('/auth')}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200/80 shadow-2xs transition-all duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Access Type</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-12 flex flex-col justify-center items-center">
        {/* Title Section */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EDF8F1] border border-[#C8E6D4] text-[#1B5E3A] text-xs font-bold uppercase tracking-wider mb-3.5 shadow-2xs">
            <Heart className="w-3.5 h-3.5 text-[#2E7D5C]" />
            <span>Healthcare User Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Select Your Account Role
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mt-2.5 max-w-xl mx-auto">
            Select your clinical or patient persona to continue to your sovereign authentication portal
          </p>
        </div>

        {/* Three Role Cards */}
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {roleOptions.map((role) => (
            <div
              key={role.id}
              onClick={() => handleRoleSelect(role.id)}
              className={`group relative ${role.cardBg} hover:opacity-95 rounded-3xl border ${role.cardBorder} ${role.cardHoverBorder} shadow-lg hover:shadow-xl transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between cursor-pointer overflow-hidden`}
            >
              {/* Top Accent Strip */}
              <div className={`absolute top-0 inset-x-0 h-1.5 ${role.accentStrip}`} />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl ${role.iconBg} border flex items-center justify-center transition-all duration-200 shadow-2xs`}>
                    <span className={role.iconColor}>{role.icon}</span>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${role.badgeBg} ${role.badgeText} border ${role.badgeBorder} text-[10px] font-bold shadow-2xs`}>
                    Level 2 Role
                  </span>
                </div>

                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mb-1">
                  {role.label}
                </h2>
                <p className={`text-xs font-semibold ${role.iconColor} mb-2`}>
                  {role.subtitle}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {role.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-200/60 flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${role.iconColor} flex-shrink-0`} />
                  <span>{role.roleFeature}</span>
                </div>
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelect(role.id);
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl ${role.btnBg} ${role.btnHoverBg} text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all duration-150 cursor-pointer`}
                >
                  <span>Continue as {role.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full px-6 sm:px-10 lg:px-16 py-4 border-t border-slate-200/70 bg-white/80 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-medium gap-2">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5C]" />
          <span>AAROVYA Health Grid • Encrypted under ABDM & HIPAA Standards</span>
        </div>
        <div className="text-[11px] text-slate-500">
          Sovereign Patient Consent • Zero-Knowledge Architecture
        </div>
      </footer>
    </div>
  );
};
