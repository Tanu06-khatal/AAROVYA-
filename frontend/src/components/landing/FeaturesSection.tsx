import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileSearch,
  FileText,
  FolderLock,
  History,
  Microscope,
  Pill,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Upload,
  Users,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Reveal } from './Reveal';

interface FeaturesSectionProps {
  tr: (text: string) => string;
  createLabel: string;
  onScrollToRoles: () => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  tr,
  createLabel,
  onScrollToRoles,
}) => {
  return (
    <div id="features" className="landing-section bg-white border-b border-slate-200">
      {/* 1. Features Introduction (Heading Left + Editorial Layered Image Right) */}
      <div className="relative py-8 sm:py-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-0 w-80 h-80 rounded-full bg-[#DBEAFE]/45 blur-3xl"
        />
        <div className="landing-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy + Two Mini Pillars */}
            <Reveal className="lg:col-span-6 space-y-6">
              <span className="landing-eyebrow">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Features Overview')}
              </span>

              <h2 className="type-landing-section tracking-tight">
                {tr('Everything You Need for Smarter Healthcare Management')}
              </h2>

              <p className="type-landing-desc max-w-xl">
                {tr(
                  'AAROVYA brings your medical history, diagnostic reports, prescriptions, and consent controls into one cohesive digital workspace—so every visit starts with complete context.'
                )}
              </p>

              {/* ROXCARE-inspired side-by-side vision/mission style cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="rounded-xl bg-[#F1F6FC] border border-[#BFDBFE] p-4 space-y-1.5 hover:bg-white hover:shadow-card transition-all">
                  <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs">
                    <FolderLock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-[15px] font-bold text-textPrimary">{tr('Unified Digital Vault')}</h3>
                  <p className="text-[13px] text-textSecondary leading-snug">
                    {tr('Categorize PDFs, lab results, and prescriptions without scattered paper folders.')}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F1F6FC] border border-[#BFDBFE] p-4 space-y-1.5 hover:bg-white hover:shadow-card transition-all">
                  <div className="w-9 h-9 rounded-lg bg-accent text-white flex items-center justify-center shadow-xs">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-[15px] font-bold text-textPrimary">{tr('Consent-First Sharing')}</h3>
                  <p className="text-[13px] text-textSecondary leading-snug">
                    {tr('Decide exactly which records each doctor sees, for how long, and revoke anytime.')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/auth">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    {createLabel}
                  </Button>
                </Link>
                <a href="#features-capabilities">
                  <Button variant="outline" size="lg">
                    {tr('Browse All Features')}
                  </Button>
                </a>
              </div>
            </Reveal>

            {/* Right Compact Rounded Image with Separate Caption Bar (no overlap) */}
            <Reveal delayMs={120} className="lg:col-span-6">
              <div className="mx-auto max-w-md lg:max-w-[460px] space-y-2.5">
                <div className="rounded-2xl overflow-hidden shadow-card border-2 border-[#BFDBFE] aspect-[16/10] bg-white">
                  <img
                    src="/assets/feature-health-locker.jpg"
                    alt={tr('Doctor and patient reviewing organized digital health records on a tablet')}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#F1F6FC] border border-[#BFDBFE] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                    </div>
                    <div className="text-xs leading-tight">
                      <span className="font-bold text-textPrimary block">{tr('6+ Core Capabilities')}</span>
                      <span className="text-textSecondary text-[11px]">{tr('Connected across portals')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-white text-primary border border-[#BFDBFE] inline-flex items-center gap-1">
                      <FileText className="w-3 h-3" aria-hidden="true" />
                      {tr('Reports')}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#E8F5EE] text-[#16734F] border border-[#A7D7BE] inline-flex items-center gap-1">
                      <Pill className="w-3 h-3" aria-hidden="true" />
                      {tr('Rx Notes')}
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* 3. Core Platform Capabilities — Asymmetric ROXCARE Bento Layout */}
      <div
        id="features-capabilities"
        className="relative py-8 sm:py-10 bg-[#F1F6FC] border-y border-slate-200 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 landing-dot-grid opacity-55"
        />

        <div className="landing-container relative z-10 space-y-5">
          {/* Header Row mirroring ROXCARE's split heading + summary + View All pill */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="landing-eyebrow">
                <FolderLock className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Core Platform Capabilities')}
              </span>
              <h2 className="type-landing-section tracking-tight">
                {tr('Structured Modules Built Around')}{' '}
                <span className="text-primary">{tr('Patient Care')}</span>
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-md lg:max-w-lg">
              <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed">
                {tr('Six integrated modules designed to replace fragmented medical files with clear, consent-driven coordination.')}
              </p>
              <Link
                to="/auth"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white border border-primary/40 text-primary font-semibold text-sm hover:bg-primary hover:text-white transition-colors whitespace-nowrap shadow-xs flex-shrink-0"
              >
                <span>{tr('Open Locker')}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Row 1, Left (7 cols): Large Photographic Overlay Card — Digital Health Locker */}
            <Reveal className="lg:col-span-7 flex">
              <Link
                to="/auth"
                className="group relative w-full min-h-[240px] sm:min-h-[260px] rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-300 flex items-end p-5 sm:p-6"
              >
                <img
                  src="/assets/feature-health-locker.jpg"
                  alt={tr('Digital Health Locker workspace')}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div aria-hidden="true" className="absolute inset-0 landing-photo-scrim" />

                <div className="relative z-10 w-full flex items-end justify-between gap-4">
                  <div className="space-y-2 max-w-lg">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100 bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 rounded-full">
                      <FolderLock className="w-3.5 h-3.5" aria-hidden="true" />
                      {tr('01 • Core Storage')}
                    </span>
                    <h3 className="text-2xl sm:text-[26px] font-bold text-white leading-tight">
                      {tr('Digital Health Locker')}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-100/95 leading-relaxed">
                      {tr('Store lab reports, prescriptions, discharge summaries, and vaccination records in categorized folders accessible anytime.')}
                    </p>
                  </div>
                  <span className="landing-arrow-circle">
                    <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </Reveal>

            {/* Row 1, Right (5 cols): Layered UI Preview Card — Document Upload & OCR */}
            <Reveal delayMs={80} className="lg:col-span-5 flex">
              <div className="group w-full rounded-2xl bg-white border border-[#BFDBFE] border-t-4 border-t-primary p-5 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-primary flex items-center justify-center">
                      <FileSearch className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-semibold text-primary bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
                      {tr('02 • Smart Indexing')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-textPrimary">
                    {tr('Document Upload & OCR')}
                  </h3>
                  <p className="text-[13.5px] text-textSecondary leading-snug">
                    {tr('Upload medical PDFs and images with structured text extraction and automatic timeline indexing.')}
                  </p>
                </div>

                {/* Mini OCR Extraction UI Card */}
                <div className="rounded-xl bg-[#F1F6FC] border border-[#BFDBFE] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-textPrimary">
                      <Upload className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      {tr('Lab_Report_CBC.pdf')}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E8F5EE] text-[#16734F] border border-[#A7D7BE] font-semibold text-[11px]">
                      {tr('Extracted')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5">
                      <span className="text-textMuted block">{tr('Category')}</span>
                      <span className="font-bold text-textPrimary">{tr('Lab Report')}</span>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5">
                      <span className="text-textMuted block">{tr('Timeline')}</span>
                      <span className="font-bold text-primary">{tr('Auto-Indexed')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Row 2, Card 3 (4 cols): Cohesive Primary-Blue Accent Card — Consent-Based Sharing */}
            <Reveal delayMs={60} className="lg:col-span-4 flex">
              <div className="group w-full rounded-2xl bg-white border border-[#BFDBFE] border-t-4 border-t-primary p-5 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-primary flex items-center justify-center">
                      <Share2 className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-semibold text-primary bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
                      {tr('03 • Control')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-textPrimary">{tr('Consent-Based Sharing')}</h3>
                  <p className="text-[13.5px] text-textSecondary leading-snug">
                    {tr('Grant doctors time-bound access to selected records and revoke sharing permissions whenever you choose.')}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-primary">
                      {tr('Time-Bound')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-brandNavy">
                      {tr('Revocable')}
                    </span>
                  </div>
                  <Link to="/auth" aria-label={tr('Open Consent-Based Sharing')} className="w-8 h-8 rounded-full bg-primary text-white hover:bg-[#1E3A8A] inline-flex items-center justify-center transition-colors">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Row 2, Card 4 (4 cols): Cohesive Emergency Accent Card — Emergency Profile & QR */}
            <Reveal delayMs={120} className="lg:col-span-4 flex">
              <div className="group w-full rounded-2xl bg-white border border-slate-200 border-t-4 border-t-[#B91C1C] p-5 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-[#B91C1C] flex items-center justify-center">
                      <QrCode className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#B91C1C] bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                      {tr('04 • Urgent Access')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-textPrimary">{tr('Emergency Profile & QR')}</h3>
                  <p className="text-[13.5px] text-textSecondary leading-snug">
                    {tr('Configure essential blood group, allergy details, and emergency contacts for quick urgent-care reference.')}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] border border-slate-200 p-2.5">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-5 h-5 text-textPrimary" aria-hidden="true" />
                  </div>
                  <div className="text-xs leading-snug">
                    <span className="font-bold text-textPrimary block">{tr('Emergency Summary Card')}</span>
                    <span className="text-textSecondary text-[11px] block">{tr('Blood Group • Allergies • Contacts')}</span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Row 2, Card 5 (4 cols): Cohesive Teal Accent Card — Auditable Access History */}
            <Reveal delayMs={180} className="lg:col-span-4 flex">
              <div className="group w-full rounded-2xl bg-white border border-[#B7D2D5] border-t-4 border-t-accent p-5 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F2F2] border border-[#B7D2D5] text-accent flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#244C5A] bg-[#E8F2F2] border border-[#B7D2D5] px-2.5 py-0.5 rounded-full">
                      {tr('05 • Transparency')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-textPrimary">{tr('Auditable Access History')}</h3>
                  <p className="text-[13.5px] text-textSecondary leading-snug">
                    {tr('Review record views, consent approvals, and verification events in a clear chronological activity log.')}
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between rounded-lg bg-[#F1F6FC] border border-[#BFDBFE] px-2.5 py-1.5">
                    <span className="font-semibold text-textPrimary flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      {tr('Consent approved')}
                    </span>
                    <span className="text-textMuted">{tr('Logged')}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-[#F1F6FC] border border-[#BFDBFE] px-2.5 py-1.5">
                    <span className="font-semibold text-textPrimary flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16734F]" aria-hidden="true" />
                      {tr('Lab report published')}
                    </span>
                    <span className="text-textMuted">{tr('Logged')}</span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Row 3, Clean Split Panoramic Card — Doctor & Lab Coordination (no cropped face, zero overlap) */}
            <Reveal delayMs={80} className="lg:col-span-12">
              <Link
                to="/auth"
                className="group rounded-2xl overflow-hidden shadow-card hover:shadow-elevated landing-navy-band transition-all duration-300 grid grid-cols-1 md:grid-cols-12 items-stretch"
              >
                <div className="md:col-span-7 lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-3.5">
                  <div className="space-y-2">
                    <span className="landing-eyebrow-dark !py-1 !px-2.5 !text-[10.5px]">
                      <Stethoscope className="w-3 h-3" aria-hidden="true" />
                      {tr('06 • Connected Workflow')}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      {tr('Doctor & Lab Coordination')}
                    </h3>
                    <p className="text-[13.5px] sm:text-sm text-blue-100 leading-relaxed max-w-2xl">
                      {tr('Connect appointments, clinical notes, prescriptions, and laboratory test orders seamlessly across patients, physicians, and diagnostic labs.')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-white">
                        {tr('Appointments')}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-white">
                        {tr('Prescriptions')}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-white">
                        {tr('Diagnostic Orders')}
                      </span>
                    </div>
                    <span className="landing-arrow-circle !w-9 !h-9">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="md:col-span-5 lg:col-span-4 relative bg-[#102A43] h-48 md:h-auto min-h-[190px] overflow-hidden">
                  <img
                    src="/assets/security-records-control.jpg"
                    alt={tr('Doctor reviewing coordinated patient records inside a modern hospital')}
                    className="w-full h-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </div>

      {/* 4. Alternating Feature Showcase (compact rows, smaller separated images) */}
      <div className="py-7 sm:py-8 bg-white">
        <div className="landing-container space-y-7 sm:space-y-8">
          {/* Showcase 1: Medical Document Management (Visual Left / Text Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-5">
              <div className="mx-auto max-w-sm lg:max-w-[380px] space-y-2">
                <div className="rounded-2xl overflow-hidden shadow-card border border-slate-200 aspect-[16/10] bg-white">
                  <img
                    src="/assets/feature-health-locker.jpg"
                    alt={tr('Medical document management on a digital tablet')}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl bg-[#F1F6FC] border border-[#BFDBFE] px-3.5 py-2 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#BFDBFE] text-primary flex items-center justify-center flex-shrink-0">
                    <FolderLock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="text-xs leading-tight">
                    <span className="font-bold text-textPrimary block">{tr('Organized Categories')}</span>
                    <span className="text-textSecondary text-[11px]">{tr('Reports • Prescriptions • Vaccines')}</span>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={80} className="lg:col-span-7 space-y-3">
              <span className="landing-eyebrow">{tr('Document Management')}</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-textPrimary leading-tight">
                {tr('Medical Document Management Made Effortless')}
              </h3>
              <p className="text-base text-textSecondary leading-relaxed">
                {tr('Keep every hospital discharge note, blood test PDF, imaging summary, and prescription neatly filed in structured locker folders instead of buried in messages or paper files.')}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm sm:text-[15px] text-textPrimary">
                {[
                  'Upload PDFs and clear scans directly into categorized folders',
                  'Filter records quickly by document type, hospital, or date',
                  'Preview and download organized documents whenever needed',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Showcase 2: Digital Health Records (Text Left / Compact Timeline UI Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-7 order-2 lg:order-1 space-y-3">
              <span className="landing-eyebrow">{tr('Longitudinal History')}</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-textPrimary leading-tight">
                {tr('Clear Digital Health Records in One Timeline')}
              </h3>
              <p className="text-base text-textSecondary leading-relaxed">
                {tr('Follow every consultation, lab result, prescription, and vaccination chronologically so you and your authorized clinicians see the full clinical picture.')}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm sm:text-[15px] text-textPrimary">
                {[
                  'Chronological health timeline across visits and diagnostics',
                  'Fast access to past prescriptions and dosage notes',
                  'Export structured record summaries for referrals or follow-ups',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delayMs={80} className="lg:col-span-5 order-1 lg:order-2">
              <div className="relative rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-white to-[#DBEAFE]/60 border border-[#BFDBFE] p-4 sm:p-5 shadow-card">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#BFDBFE]">
                  <div>
                    <span className="text-sm font-bold text-textPrimary block">{tr('Unified Health Timeline')}</span>
                    <span className="text-xs text-textSecondary">{tr('Chronological medical event view')}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white border border-[#BFDBFE] text-xs font-semibold text-primary">
                    {tr('Patient View')}
                  </span>
                </div>

                <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#BFDBFE]">
                  {[
                    { icon: <Microscope className="w-4 h-4 text-[#244C5A]" />, badge: 'Lab Report', tone: 'bg-[#E8F2F2] text-[#244C5A] border-[#B7D2D5]', title: 'Complete Blood Count (CBC)', meta: 'Uploaded & indexed in Health Locker' },
                    { icon: <Stethoscope className="w-4 h-4 text-[#0369A1]" />, badge: 'Consultation', tone: 'bg-[#E0F2FE] text-[#0369A1] border-[#9AD0EC]', title: 'Cardiology Follow-up Note', meta: 'Shared with patient consent' },
                    { icon: <Pill className="w-4 h-4 text-[#16734F]" />, badge: 'Prescription', tone: 'bg-[#E8F5EE] text-[#16734F] border-[#A7D7BE]', title: 'Updated Medication Plan', meta: 'Linked with reminder schedule' },
                  ].map((ev) => (
                    <div key={ev.title} className="relative rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[22px] top-5 w-3 h-3 rounded-full bg-primary ring-4 ring-[#EFF6FF]"
                      />
                      <div className="w-9 h-9 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center flex-shrink-0">
                        {ev.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-textPrimary">{tr(ev.title)}</span>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${ev.tone}`}>
                            {tr(ev.badge)}
                          </span>
                        </div>
                        <span className="text-xs text-textSecondary block mt-0.5">{tr(ev.meta)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Showcase 3: Doctor & Patient Coordination (Compact Visual Left / Text Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <Reveal className="lg:col-span-5">
              <div className="mx-auto max-w-sm lg:max-w-[380px] space-y-2">
                <div className="rounded-2xl overflow-hidden shadow-card border border-slate-200 aspect-[16/10] bg-white">
                  <img
                    src="/assets/security-records-control.jpg"
                    alt={tr('Doctor coordinating appointments and authorized medical records')}
                    className="w-full h-full object-cover object-[center_18%]"
                  />
                </div>
                <div className="rounded-xl bg-[#F0F6FA] border border-[#9AD0EC] px-3.5 py-2 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#9AD0EC] text-[#0369A1] flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="text-xs leading-tight">
                    <span className="font-bold text-textPrimary block">{tr('Appointment & Access Ready')}</span>
                    <span className="text-textSecondary text-[11px]">{tr('Approved records available during visit')}</span>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={80} className="lg:col-span-7 space-y-3">
              <span className="landing-eyebrow">{tr('Clinical Coordination')}</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-textPrimary leading-tight">
                {tr('Seamless Doctor & Patient Coordination')}
              </h3>
              <p className="text-sm sm:text-[15px] text-textSecondary leading-relaxed">
                {tr('From booking appointments to reviewing authorized records and issuing digital prescriptions, patients and physicians stay aligned at every stage of care.')}
              </p>
              <ul className="space-y-2 pt-1 text-sm text-textPrimary">
                {[
                  'Schedule consultations and manage follow-up visits cleanly',
                  'Request and grant record access tied directly to patient consent',
                  'Deliver structured digital prescriptions right into the locker',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E0F2FE] border border-[#9AD0EC] text-[#0369A1] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{tr(item)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
};
