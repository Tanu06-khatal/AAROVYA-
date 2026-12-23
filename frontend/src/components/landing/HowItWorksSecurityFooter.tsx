import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderLock,
  History,
  KeyRound,
  QrCode,
  Share2,
  Shield,
  ShieldCheck,
  Stethoscope,
  Upload,
  UserCheck,
  HeartPulse,
  Lock,
  FileCheck2,
  Layers,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';
import { Reveal } from './Reveal';

interface TrProps {
  tr: (text: string) => string;
}

export const HowItWorksSection: React.FC<TrProps> = ({ tr }) => {
  const steps = [
    {
      num: '01',
      title: 'Create Your Health Locker.',
      desc: 'Register under your healthcare role and set up your personal AAROVYA workspace.',
      icon: <UserCheck className="w-5 h-5" aria-hidden="true" />,
    },
    {
      num: '02',
      title: 'Upload Medical Records.',
      desc: 'Add prescriptions, diagnostic PDFs, and scan documents with structured indexing.',
      icon: <Upload className="w-5 h-5" aria-hidden="true" />,
    },
    {
      num: '03',
      title: 'Organize Your Health History.',
      desc: 'Group files by category and track every visit along your unified health timeline.',
      icon: <FolderLock className="w-5 h-5" aria-hidden="true" />,
    },
    {
      num: '04',
      title: 'Connect with Doctors and Laboratories.',
      desc: 'Book consultations, receive prescriptions, and track laboratory test reports.',
      icon: <Stethoscope className="w-5 h-5" aria-hidden="true" />,
    },
    {
      num: '05',
      title: 'Share Records with Consent.',
      desc: 'Grant time-bound, selective access to clinicians and revoke permissions anytime.',
      icon: <Share2 className="w-5 h-5" aria-hidden="true" />,
    },
    {
      num: '06',
      title: 'Manage Your Healthcare.',
      desc: 'Stay on top of reminders, emergency profiles, and traceable record activity.',
      icon: <HeartPulse className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="landing-section py-8 sm:py-10 bg-[#F1F6FC] border-b border-slate-200 overflow-hidden"
    >
      <div className="landing-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          {/* Left Sticky Editorial Visual Column (ROXCARE collage + floating navy stat) */}
          <Reveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <span className="landing-eyebrow">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('How It Works')}
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight leading-tight">
              {tr('Your Healthcare Journey, Connected.')}
            </h2>

            <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed">
              {tr('Six clear steps take you from scattered medical paperwork to an organized, consent-controlled digital health locker.')}
            </p>

            {/* Stacked Editorial Photo Collage */}
            <div className="relative pt-1">
              <div className="grid grid-cols-12 gap-2.5 items-stretch">
                <div className="col-span-7 rounded-2xl overflow-hidden shadow-card border-2 border-white aspect-[4/3]">
                  <img
                    src="/assets/feature-health-locker.jpg"
                    alt={tr('Doctor and patient going through medical history together')}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-5 rounded-2xl overflow-hidden shadow-card border-2 border-white aspect-[4/3]">
                  <img
                    src="/assets/role-patient-care.jpg"
                    alt={tr('Patient managing her health records at home')}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="landing-floating-stat rounded-xl px-4 py-2.5 inline-flex items-center gap-2.5 -mt-5 ml-3 relative z-10">
                <span className="text-xl font-extrabold leading-none">6</span>
                <div className="text-[11px] leading-tight">
                  <span className="font-bold block">{tr('Connected Steps')}</span>
                  <span className="text-blue-100">{tr('Simple, Guided Setup')}</span>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <Link to="/auth">
                <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  {tr('Start Your Journey')}
                </Button>
              </Link>
            </div>
          </Reveal>

          {/* Right Connected Numbered Timeline (compact boxes with crisp watermark numerals) */}
          <div className="lg:col-span-7 relative">
            {/* Vertical connecting line */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute left-[21px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-[#BFDBFE] via-primary/40 to-[#BFDBFE]"
            />

            <div className="space-y-2.5">
              {steps.map((st, idx) => (
                <Reveal key={st.num} delayMs={idx * 30}>
                  <div className="group relative rounded-xl bg-white border border-slate-200 hover:border-primary/60 p-3 sm:p-3.5 shadow-xs hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3.5">
                    <div className="relative z-10 w-10 h-10 rounded-xl bg-[#EFF6FF] group-hover:bg-primary border border-[#BFDBFE] group-hover:border-primary text-primary group-hover:text-white flex items-center justify-center flex-shrink-0 transition-colors duration-200">
                      {st.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary sm:hidden block">
                        {tr('Step')} {st.num}
                      </span>
                      <h3 className="text-[15px] font-bold text-textPrimary leading-snug">
                        {tr(st.title)}
                      </h3>
                      <p className="text-[13px] text-textSecondary leading-snug mt-0.5">
                        {tr(st.desc)}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="landing-step-num hidden sm:block select-none flex-shrink-0 pl-1"
                    >
                      {st.num}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const SecuritySection: React.FC<TrProps> = ({ tr }) => {
  const pillars = [
    {
      title: 'Patient-Controlled Consent',
      desc: 'Clinicians only access records when an explicit, active patient consent grant authorizes them.',
      icon: <ShieldCheck className="w-5 h-5" aria-hidden="true" />,
      badge: 'Consent First',
    },
    {
      title: 'Role-Based Access',
      desc: 'Strict separation between Patient, Doctor, Diagnostic Laboratory, and Admin portal views.',
      icon: <KeyRound className="w-5 h-5" aria-hidden="true" />,
      badge: 'Scoped Portals',
    },
    {
      title: 'Revocable Sharing',
      desc: 'Set expiration windows and view or download limits—and revoke active links whenever needed.',
      icon: <Share2 className="w-5 h-5" aria-hidden="true" />,
      badge: 'Time-Bound',
    },
    {
      title: 'Secure Document Management',
      desc: 'Keep uploaded reports, prescriptions, and discharge notes organized inside your structured locker.',
      icon: <Lock className="w-5 h-5" aria-hidden="true" />,
      badge: 'Organized Vault',
    },
    {
      title: 'Auditable Access History',
      desc: 'Review chronological records of document views, sharing approvals, and verification events.',
      icon: <History className="w-5 h-5" aria-hidden="true" />,
      badge: 'Traceable Logs',
    },
    {
      title: 'Emergency Profile and QR',
      desc: 'Manage blood group, allergy notes, and emergency contact details for urgent care reference.',
      icon: <QrCode className="w-5 h-5" aria-hidden="true" />,
      badge: 'Urgent Ready',
    },
  ];

  return (
    <section
      id="security"
      className="landing-section bg-white border-b border-slate-200 overflow-hidden"
    >
      {/* Dramatic ROXCARE-inspired Dark Navy Band with Separate Compact Photo */}
      <div className="landing-navy-band relative pt-8 pb-16 sm:pt-10 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/3 w-80 h-80 rounded-full bg-accent/20 blur-3xl"
        />

        <div className="landing-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
            <Reveal className="lg:col-span-7 space-y-4 text-white">
              <span className="landing-eyebrow-dark">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Security & Privacy')}
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {tr('Your Health Data. Your Control.')}
              </h2>

              <p className="text-sm sm:text-base text-blue-100/95 leading-relaxed max-w-xl">
                {tr(
                  'AAROVYA is designed around transparent patient consent, role-scoped access, revocable sharing permissions, and clear audit trails—putting you in control of every record.'
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 max-w-lg text-sm">
                <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#93C5FD] flex-shrink-0" aria-hidden="true" />
                  <span className="text-white font-medium">{tr('Explicit consent required')}</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
                  <FileCheck2 className="w-4 h-4 text-[#93C5FD] flex-shrink-0" aria-hidden="true" />
                  <span className="text-white font-medium">{tr('Traceable access records')}</span>
                </div>
              </div>
            </Reveal>

            {/* Right Separate Compact Editorial Photo (caption below, zero overlap) */}
            <Reveal delayMs={80} className="lg:col-span-5">
              <div className="mx-auto max-w-sm lg:max-w-[360px] lg:ml-auto lg:mr-0 space-y-2.5">
                <div className="rounded-2xl overflow-hidden shadow-elevated border-2 border-white/80 aspect-[16/10] bg-[#102A43]">
                  <img
                    src="/assets/security-records-control.jpg"
                    alt={tr('Doctor holding digital tablet representing controlled healthcare record access')}
                    className="w-full h-full object-cover object-[center_18%]"
                  />
                </div>

                <div className="rounded-xl bg-white text-textPrimary shadow-card border border-[#BFDBFE] px-3.5 py-2.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="text-xs leading-tight">
                    <span className="font-extrabold text-brandNavy block">
                      {tr('Consent-Controlled')}
                    </span>
                    <span className="text-textSecondary text-[11px] block">
                      {tr('Revoke access anytime')}
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Overlapping Layered Cards Grid for All 6 Security Pillars */}
      <div className="landing-container relative z-20 -mt-10 sm:-mt-12 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {pillars.map((pillar, idx) => (
            <Reveal key={pillar.title} delayMs={idx * 30} className="flex">
              <div className="group w-full rounded-xl bg-white border border-slate-200 border-t-4 border-t-primary p-4 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      {pillar.icon}
                    </div>
                    <span className="text-[10.5px] font-bold text-brandNavy bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
                      {tr(pillar.badge)}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-bold text-textPrimary">{tr(pillar.title)}</h3>
                  <p className="text-[13px] text-textSecondary leading-snug">{tr(pillar.desc)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

interface LandingFooterProps {
  tr: (text: string) => string;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ tr }) => {
  return (
    <footer className="landing-section bg-[#102A43] text-slate-200 border-t border-[#1E3A8A]/60 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#2563EB] via-[#0891B2] to-[#1E3A8A]"
      />

      <div className="landing-container relative z-10 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 items-start">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" surface="dark" linkTo="/" />
              <div className="min-w-0">
                <span className="text-base font-extrabold text-white tracking-tight block leading-tight">
                  AAROVYA
                </span>
                <span className="text-[11px] text-blue-200 block leading-tight">
                  {tr('Unified Digital Health Locker')}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
              {tr('Store medical records, coordinate consultations and diagnostic reports, and control sharing through explicit patient consent.')}
            </p>
          </div>

          {/* Role Portals */}
          <div className="lg:col-span-3 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              {tr('Role Portals')}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] text-slate-300">
              <Link to="/auth/user/login/patient" className="hover:text-white transition-colors">
                {tr('Patient Sign In')}
              </Link>
              <Link to="/auth/user/login/doctor" className="hover:text-white transition-colors">
                {tr('Doctor Sign In')}
              </Link>
              <Link to="/auth/user/login/laboratory" className="hover:text-white transition-colors">
                {tr('Lab Sign In')}
              </Link>
              <Link
                to="/auth/admin/login"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <Shield className="w-3 h-3 text-blue-300 flex-shrink-0" aria-hidden="true" />
                <span>{tr('Admin Portal')}</span>
              </Link>
            </div>
          </div>

          {/* Account & Urgent Access */}
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              {tr('Quick Access')}
            </h3>
            <ul className="space-y-1.5 text-[13px] text-slate-300">
              <li>
                <Link to="/auth/user/roles" className="hover:text-white transition-colors">
                  {tr('Create Account')}
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white transition-colors">
                  {tr('Forgot Password')}
                </Link>
              </li>
              <li>
                <Link
                  to="/emergency/access"
                  className="inline-flex items-center gap-1 text-rose-200 hover:text-white transition-colors"
                >
                  <QrCode className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                  <span>{tr('Emergency Access')}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Modules Snapshot */}
          <div className="lg:col-span-3 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              {tr('Included Modules')}
            </h3>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
              {['Health Locker', 'OCR Upload', 'Lab Reports', 'Consent Center', 'Audit Logs', 'Emergency QR'].map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200"
                >
                  {tr(item)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11.5px] text-slate-400">
          <span>&copy; {new Date().getFullYear()} AAROVYA. {tr('All rights reserved.')}</span>
          <span>{tr('Patient-Controlled • Role-Based • Traceable Access')}</span>
        </div>
      </div>
    </footer>
  );
};
