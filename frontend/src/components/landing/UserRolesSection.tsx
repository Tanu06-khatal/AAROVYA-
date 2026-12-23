import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  Microscope,
  Pill,
  ShieldCheck,
  Stethoscope,
  Upload,
  Users,
} from 'lucide-react';
import { Reveal } from './Reveal';

interface UserRolesSectionProps {
  tr: (text: string) => string;
}

export const UserRolesSection: React.FC<UserRolesSectionProps> = ({ tr }) => {
  return (
    <section id="roles" className="landing-section py-8 sm:py-10 bg-white border-b border-slate-200 overflow-hidden">
      <div className="landing-container space-y-5 sm:space-y-6">
        {/* Section Heading */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-1">
          <div className="space-y-2 max-w-2xl">
            <span className="landing-eyebrow">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('User Roles')}
            </span>
            <h2 className="type-landing-section tracking-tight">
              {tr('Dedicated Portals Designed for')}{' '}
              <span className="text-primary">{tr('Every Healthcare Role')}</span>
            </h2>
          </div>
          <p className="type-landing-desc max-w-lg">
            {tr('Purpose-built workspaces giving patients, physicians, and diagnostic laboratories the exact tools they need with clear role separation.')}
          </p>
        </Reveal>

        {/* 1. Patient — Separated Mint-Green Role Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#F3F8F5] to-white border-2 border-[#A7D7BE] border-t-4 border-t-[#16734F] shadow-card p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-5">
              <div className="mx-auto max-w-sm lg:max-w-[360px] space-y-2">
                <div className="rounded-2xl overflow-hidden shadow-xs border-2 border-[#A7D7BE] aspect-[16/10] bg-white">
                  <img
                    src="/assets/role-patient-care.jpg"
                    alt={tr('Patient reviewing health records comfortably on a smartphone')}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="rounded-xl bg-white border border-[#A7D7BE] px-3.5 py-2 flex items-center justify-between gap-3">
                  <div className="text-xs leading-tight">
                    <span className="font-bold text-[#123D2D] block">{tr('Patient Health Locker')}</span>
                    <span className="text-textSecondary text-[11px]">{tr('Reports organized • Sharing controlled')}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#E8F5EE] text-[#16734F] border border-[#A7D7BE] flex-shrink-0">
                    {tr('Personal')}
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5EE] border border-[#A7D7BE] text-[#16734F] text-[11.5px] font-bold uppercase tracking-wider">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('01 • Patient Portal')}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#123D2D] tracking-tight leading-tight">
                {tr('Patient')}
              </h3>

              <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed max-w-xl">
                {tr('Your personal health locker for organizing medical records, managing appointments, and deciding who can view your health history.')}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                {[
                  'Manage health records',
                  'Upload medical reports',
                  'Book appointments',
                  'Control record sharing',
                  'View medical history',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-xl bg-white border border-[#C8DDD1] px-3 py-2 text-[13px] font-medium text-textPrimary"
                  >
                    <span className="w-[18px] h-[18px] rounded-full bg-[#16734F] text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1.5">
                <Link to="/auth/user/login/patient">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-6 py-2.5 rounded-xl bg-[#16734F] hover:bg-[#125C40] text-white font-semibold text-sm shadow-xs transition-all cursor-pointer"
                  >
                    <span>{tr('Patient Sign In')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        {/* 2. Doctor — Separated Clinical-Blue Role Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#F0F6FA] to-white border-2 border-[#9AD0EC] border-t-4 border-t-[#0369A1] shadow-card p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-7 order-2 lg:order-1 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0F2FE] border border-[#9AD0EC] text-[#0369A1] text-[11.5px] font-bold uppercase tracking-wider">
                <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('02 • Doctor Portal')}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#102D49] tracking-tight leading-tight">
                {tr('Doctor')}
              </h3>

              <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed max-w-xl">
                {tr('A focused clinical workspace for physicians to review patient-authorized records, track consultations, and deliver structured prescriptions.')}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                {[
                  'View authorized patient records',
                  'Review reports',
                  'Manage consultations',
                  'Provide prescriptions',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-xl bg-white border border-[#C8DCE8] px-3 py-2 text-[13px] font-medium text-textPrimary"
                  >
                    <span className="w-[18px] h-[18px] rounded-full bg-[#0369A1] text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1.5">
                <Link to="/auth/user/login/doctor">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-6 py-2.5 rounded-xl bg-[#0369A1] hover:bg-[#075985] text-white font-semibold text-sm shadow-xs transition-all cursor-pointer"
                  >
                    <span>{tr('Doctor Sign In')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </Link>
              </div>
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-5 order-1 lg:order-2">
              <div className="mx-auto max-w-sm lg:max-w-[360px] space-y-2">
                <div className="rounded-2xl overflow-hidden shadow-xs border-2 border-[#9AD0EC] aspect-[16/10] bg-white">
                  <img
                    src="/assets/security-records-control.jpg"
                    alt={tr('Doctor reviewing authorized patient health records on a tablet')}
                    className="w-full h-full object-cover object-[center_18%]"
                  />
                </div>

                <div className="rounded-xl bg-white border border-[#9AD0EC] px-3.5 py-2 flex items-center justify-between gap-3">
                  <div className="text-xs leading-tight">
                    <span className="font-bold text-[#102D49] block">{tr('Clinical Workspace')}</span>
                    <span className="text-textSecondary text-[11px] inline-flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-[#0369A1]" aria-hidden="true" />
                      {tr('Appointments • Notes • Prescriptions')}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#E0F2FE] text-[#0369A1] border border-[#9AD0EC] flex-shrink-0">
                    {tr('Consent Verified')}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* 3. Diagnostic Laboratory — Separated Slate-Teal Role Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#E8F2F2] to-white border-2 border-[#B7D2D5] border-t-4 border-t-[#426E78] shadow-card p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-5">
              {/* Compact Laboratory Operations Hub Preview */}
              <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#244C5A] via-[#32606B] to-[#426E78] p-4 sm:p-5 shadow-card text-white space-y-3.5">
                <div className="flex items-center justify-between pb-3 border-b border-white/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0">
                      <Microscope className="w-5 h-5 text-[#D8ECEC]" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-sm font-bold block">{tr('Laboratory Operations Hub')}</span>
                      <span className="text-[11px] text-[#D8ECEC]">{tr('Test orders & verified reports')}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10.5px] font-semibold">
                    {tr('Lab Staff')}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-xl bg-white/10 border border-white/15 p-2.5 space-y-0.5">
                    <FileText className="w-3.5 h-3.5 text-[#D8ECEC]" aria-hidden="true" />
                    <span className="font-bold block">{tr('Test Orders')}</span>
                    <span className="text-[#D8ECEC]/85 text-[10px] block leading-tight">{tr('Incoming queue')}</span>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/15 p-2.5 space-y-0.5">
                    <Upload className="w-3.5 h-3.5 text-[#D8ECEC]" aria-hidden="true" />
                    <span className="font-bold block">{tr('PDF Upload')}</span>
                    <span className="text-[#D8ECEC]/85 text-[10px] block leading-tight">{tr('Clean report')}</span>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/15 p-2.5 space-y-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D8ECEC]" aria-hidden="true" />
                    <span className="font-bold block">{tr('Verified')}</span>
                    <span className="text-[#D8ECEC]/85 text-[10px] block leading-tight">{tr('Locker delivery')}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="rounded-lg bg-white text-[#244C5A] px-3 py-2 flex items-center justify-between text-[11.5px] shadow-2xs">
                    <span className="font-bold">{tr('Complete Blood Count (CBC)')}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F5EE] text-[#16734F] font-semibold text-[10px]">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      {tr('Verified')}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white/95 text-[#244C5A] px-3 py-2 flex items-center justify-between text-[11.5px] shadow-2xs">
                    <span className="font-bold">{tr('Thyroid & Lipid Panel')}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5] font-semibold text-[10px]">
                      {tr('Testing')}
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F2F2] border border-[#B7D2D5] text-[#244C5A] text-[11.5px] font-bold uppercase tracking-wider">
                <Microscope className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('03 • Diagnostic Lab')}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#244C5A] tracking-tight leading-tight">
                {tr('Diagnostic Laboratory')}
              </h3>

              <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed max-w-xl">
                {tr('Streamline diagnostic workflows from incoming test orders to uploading reports and sharing verified results straight into patient health lockers.')}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                {[
                  'Manage test orders',
                  'Upload laboratory reports',
                  'Share verified results',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-xl bg-white border border-[#B7D2D5] px-3 py-2 text-[13px] font-medium text-[#142B32]"
                  >
                    <span className="w-[18px] h-[18px] rounded-full bg-[#426E78] text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1.5">
                <Link to="/auth/user/login/laboratory">
                  <button
                    type="button"
                    className="landing-lab-staff-btn inline-flex items-center justify-center gap-2 min-h-[42px] px-6 py-2.5 rounded-xl font-semibold text-sm shadow-xs cursor-pointer"
                    style={{ backgroundColor: '#426E78', color: '#FFFFFF' }}
                  >
                    <span>{tr('Laboratory Sign In')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
