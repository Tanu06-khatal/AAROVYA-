import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderLock,
  ShieldCheck,
  QrCode,
  Users,
  ArrowRight,
  CheckCircle2,
  FileText,
  Stethoscope,
  Microscope,
  Shield,
  Pill,
  Share2,
  FileSearch,
  History,
  Check,
  Menu,
  X,
  HeartPulse,
  UserCheck,
  Key,
  Calendar,
  Search,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { LanguageSelector } from '../../components/common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';
import { FeaturesSection } from '../../components/landing/FeaturesSection';
import { UserRolesSection } from '../../components/landing/UserRolesSection';
import {
  HowItWorksSection,
  SecuritySection,
  LandingFooter,
} from '../../components/landing/HowItWorksSecurityFooter';

type SectionId = 'home' | 'features' | 'roles' | 'how-it-works' | 'security';

export const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [previewRole, setPreviewRole] = useState<'patient' | 'doctor' | 'laboratory'>('patient');
  const { t, tr } = useLanguage();

  const previewConfig = {
    patient: {
      sidebarBg: 'bg-[#123D2D]',
      activeNavBg: 'bg-[#246B50]',
      pillClass: 'text-[#16734F] bg-[#E8F5EE] border-[#A7D7BE]',
      title: 'Patient Portal',
      panelBg: 'bg-[#F3F8F5]',
      panelBorder: 'border-[#C8DDD1]',
      heading: 'Personal Health Locker',
      sub: 'Records, lab reports & sharing overview',
      card1Label: 'Saved Records',
      card1Val: 'Organized',
      card2Label: 'Doctor Access',
      card2Val: 'Patient Approved',
      item1Title: 'Complete Blood Count Report',
      item1Badge: 'Verified',
      item2Title: 'Cardiology Prescription',
      item2Badge: 'Active',
    },
    doctor: {
      sidebarBg: 'bg-[#102D49]',
      activeNavBg: 'bg-[#075985]',
      pillClass: 'text-[#0369A1] bg-[#E0F2FE] border-[#9AD0EC]',
      title: 'Doctor Workspace',
      panelBg: 'bg-[#F0F6FA]',
      panelBorder: 'border-[#C8DCE8]',
      heading: 'Clinical Appointments & Records',
      sub: 'Authorized patient history & prescriptions',
      card1Label: 'Patient Access',
      card1Val: 'Consent Verified',
      card2Label: 'Today Schedule',
      card2Val: 'Consultations',
      item1Title: 'Approved Health Timeline',
      item1Badge: 'Ready',
      item2Title: 'Prescription & Lab Order',
      item2Badge: 'In Progress',
    },
    laboratory: {
      sidebarBg: 'bg-[#244C5A]',
      activeNavBg: 'bg-[#638F95]',
      pillClass: 'text-[#244C5A] bg-[#E8F2F2] border-[#B7D2D5]',
      title: 'Laboratory Portal',
      panelBg: 'bg-[#E8F2F2]',
      panelBorder: 'border-[#C7DADA]',
      heading: 'Diagnostic Test Queue',
      sub: 'Sample tracking & verified report delivery',
      card1Label: 'Test Orders',
      card1Val: 'Assigned Queue',
      card2Label: 'Report Upload',
      card2Val: 'Direct Delivery',
      item1Title: 'Thyroid & Lipid Panel Order',
      item1Badge: 'Testing',
      item2Title: 'CBC Report Verification',
      item2Badge: 'Published',
    },
  }[previewRole];

  useEffect(() => {
    const sections: SectionId[] = ['home', 'features', 'roles', 'how-it-works', 'security'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current: SectionId = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: SectionId) => {
    setMobileMenuOpen(false);
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'home', label: t('home') },
    { id: 'features', label: t('features') },
    { id: 'roles', label: t('userRoles') },
    { id: 'how-it-works', label: t('howItWorks') },
    { id: 'security', label: t('securityPrivacy') },
  ];

  return (
    <div id="home" className="landing-page text-textPrimary flex flex-col antialiased">
      {/* 1. Sticky Public Navbar (78px full-width with larger top-left logo & nav typography) */}
      <header className="landing-navbar border-t-[3px] border-t-primary">
        <div className="landing-navbar-inner">
          <div className="flex items-center gap-3">
            <BrandLogo size="navbar" linkTo="/" />
            <div className="hidden sm:block pl-3.5 border-l-2 border-slate-300">
              <span className="text-[15px] font-extrabold text-primary block leading-tight tracking-tight">
                AAROVYA
              </span>
              <span className="text-[13px] font-medium text-textSecondary leading-tight">
                {tr('Digital Health Locker')}
              </span>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center justify-center gap-7 xl:gap-8">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`text-[15.5px] xl:text-base leading-[1.4] py-1.5 border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-primary font-bold border-primary'
                      : 'text-textPrimary/85 font-semibold border-transparent hover:text-primary hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center justify-end gap-2.5">
            <LanguageSelector compact={true} className="hidden md:inline-flex" />
            <div className="hidden sm:flex items-center gap-2.5">
              <Link to="/auth">
                <Button variant="outline" size="md" className="text-[15px] font-semibold px-5">
                  {t('signIn')}
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="primary" size="md" className="text-[15px] font-semibold px-5">
                  {t('createHealthLocker')}
                </Button>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-textPrimary hover:bg-slate-100 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-300 px-4 pt-3 pb-5 space-y-3 shadow-elevated">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`block px-3.5 py-2.5 rounded-lg text-[15px] ${
                    activeSection === item.id
                      ? 'bg-blue-50 text-primary font-semibold'
                      : 'text-textPrimary font-medium hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2.5">
              <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="md" fullWidth>
                  {t('signIn')}
                </Button>
              </Link>
              <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" size="md" fullWidth>
                  {t('createHealthLocker')}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="landing-section relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-[#F8FBFF] border-b border-slate-200">
        {/* Soft blurred modern hospital corridor background */}
        <img
          src="/assets/hero-hospital-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right scale-[1.03] select-none"
        />
        {/* Bright clinical fade for crisp headline readability on the left while revealing the corridor on the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-[#DBEAFE]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-transparent to-white/70"
        />
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-100/30 blur-3xl" />

        <div className="landing-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-brandNavy text-[13.5px] font-semibold shadow-xs">
                <HeartPulse className="w-4 h-4 text-rose-500 animate-heartbeat" aria-hidden="true" />
                <span>{tr('Unified Digital Health Locker & Care Coordination')}</span>
              </div>

              <h1 className="type-landing-hero tracking-tight">
                {tr('Your Complete Health History.')}{' '}
                <span className="text-primary">{tr('One Unified Digital Locker.')}</span>
              </h1>

              <p className="type-landing-desc max-w-xl mx-auto lg:mx-0">
                {tr(
                  'AAROVYA connects patients, doctors, and diagnostic laboratories in one clear healthcare platform. Organize medical records, book appointments, view lab reports, and control record sharing.'
                )}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" fullWidth rightIcon={<ArrowRight className="w-4 h-4" />}>
                    {t('createHealthLocker')}
                  </Button>
                </Link>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('features');
                  }}
                  className="w-full sm:w-auto"
                >
                  <Button variant="outline" size="lg" fullWidth>
                    {tr('Explore Features')}
                  </Button>
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-[14.5px] font-medium text-textPrimary">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" aria-hidden="true" />
                  {tr('Role-based portal access')}
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                  {tr('Patient-controlled consent')}
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-secondaryBrand flex-shrink-0" aria-hidden="true" />
                  {tr('Revocable sharing links')}
                </span>
              </div>
            </div>

            {/* Interactive Animated Multi-Portal Laptop Preview */}
            <div className="lg:col-span-6 relative flex flex-col items-center gap-4">
              {/* Interactive Role Preview Tabs */}
              <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-white border-2 border-slate-200 shadow-card">
                {(
                  [
                    { id: 'patient', label: 'Patient View', active: 'bg-[#16734F] text-white' },
                    { id: 'doctor', label: 'Doctor View', active: 'bg-[#0369A1] text-white' },
                    { id: 'laboratory', label: 'Lab View', active: 'landing-lab-preview-tab-active' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewRole(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                      previewRole === tab.id
                        ? `${tab.active} shadow-xs`
                        : tab.id === 'laboratory'
                        ? 'text-textSecondary landing-lab-preview-tab-idle'
                        : 'text-textSecondary hover:text-textPrimary hover:bg-slate-100'
                    }`}
                  >
                    {tr(tab.label)}
                  </button>
                ))}
              </div>

              <div className="relative w-full max-w-xl mx-auto select-none" aria-label="AAROVYA interactive portal preview">
                {/* Floating Animated Care Badges */}
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border-2 border-emerald-200 shadow-elevated absolute -top-4 -right-3 z-20 animate-float-gentle">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-textPrimary">{tr('Live Health Sync')}</span>
                </div>

                <div className="relative rounded-t-2xl bg-slate-900 pt-2.5 px-2.5 sm:pt-3 sm:px-3 pb-0 shadow-elevated border-t border-x border-slate-700">
                  <div className="rounded-t-lg overflow-hidden bg-white border border-slate-800 text-[11px] leading-tight flex flex-col h-[290px] sm:h-[340px] transition-all">
                    <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center justify-between text-textPrimary flex-shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <span className="ml-2 font-extrabold text-brandNavy text-xs">AAROVYA</span>
                      </div>
                      <div className="hidden sm:flex items-center gap-1.5 bg-white border border-slate-300 rounded-md px-2.5 py-1 text-textMuted text-[10.5px] w-48 truncate">
                        <Search className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{tr('Search records...')}</span>
                      </div>
                      <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${previewConfig.pillClass}`}>
                        {tr(previewConfig.title)}
                      </span>
                    </div>

                    <div className="flex flex-1 overflow-hidden">
                      <div className={`w-28 ${previewConfig.sidebarBg} text-white/90 p-2.5 flex flex-col justify-between flex-shrink-0 text-[10.5px] transition-colors duration-300`}>
                        <div className="space-y-1.5">
                          <div className={`px-2 py-1.5 rounded ${previewConfig.activeNavBg} text-white font-semibold flex items-center gap-1.5`}>
                            <FolderLock className="w-3 h-3" />
                            <span>{tr('Dashboard')}</span>
                          </div>
                          <div className="px-2 py-1 text-white/80 flex items-center gap-1.5">
                            <FileText className="w-3 h-3" />
                            <span>{tr('Records')}</span>
                          </div>
                          <div className="px-2 py-1 text-white/80 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            <span>{tr('Schedule')}</span>
                          </div>
                          <div className="px-2 py-1 text-white/80 flex items-center gap-1.5">
                            <Pill className="w-3 h-3" />
                            <span>{tr('Orders')}</span>
                          </div>
                          <div className="px-2 py-1 text-white/80 flex items-center gap-1.5">
                            <History className="w-3 h-3" />
                            <span>{tr('Timeline')}</span>
                          </div>
                        </div>

                        <div className="p-1.5 rounded bg-rose-700/90 text-white text-[9.5px] font-semibold flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          <span>{tr('Emergency QR')}</span>
                        </div>
                      </div>

                      <div className={`flex-1 ${previewConfig.panelBg} p-3 overflow-hidden flex flex-col gap-2.5 transition-colors duration-300`}>
                        <div className={`flex items-center justify-between pb-2 border-b ${previewConfig.panelBorder}`}>
                          <div>
                            <span className="font-bold text-textPrimary text-xs block">
                              {tr(previewConfig.heading)}
                            </span>
                            <span className="text-[10.5px] text-textSecondary">
                              {tr(previewConfig.sub)}
                            </span>
                          </div>
                          <div className="w-20 h-5 overflow-hidden">
                            <svg viewBox="0 0 120 24" className="w-full h-full" fill="none">
                              <path
                                d="M0,12 L30,12 L38,5 L46,19 L54,3 L62,21 L70,10 L78,14 L120,12"
                                stroke={previewRole === 'laboratory' ? '#426E78' : '#16734F'}
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                className="animate-ecg-flow"
                              />
                            </svg>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className={`p-2 bg-white rounded-lg border ${previewConfig.panelBorder}`}>
                            <span className="text-[10px] text-textSecondary block">{tr(previewConfig.card1Label)}</span>
                            <span className="text-xs sm:text-sm font-bold text-textPrimary">{tr(previewConfig.card1Val)}</span>
                          </div>
                          <div className={`p-2 bg-white rounded-lg border ${previewConfig.panelBorder}`}>
                            <span className="text-[10px] text-textSecondary block">{tr(previewConfig.card2Label)}</span>
                            <span className="text-xs sm:text-sm font-bold text-primary">{tr(previewConfig.card2Val)}</span>
                          </div>
                        </div>

                        <div className="space-y-1.5 flex-1">
                          <div className={`p-2 bg-white rounded-lg border ${previewConfig.panelBorder} flex items-center justify-between text-[10.5px]`}>
                            <div className="flex items-center gap-1.5 truncate">
                              <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                              <span className="font-semibold text-textPrimary truncate">{tr(previewConfig.item1Title)}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[9.5px]">
                              {tr(previewConfig.item1Badge)}
                            </span>
                          </div>
                          <div className={`p-2 bg-white rounded-lg border ${previewConfig.panelBorder} flex items-center justify-between text-[10.5px]`}>
                            <div className="flex items-center gap-1.5 truncate">
                              <Pill className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                              <span className="font-semibold text-textPrimary truncate">{tr(previewConfig.item2Title)}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200 font-semibold text-[9.5px]">
                              {tr(previewConfig.item2Badge)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative mx-auto h-3.5 w-[104%] -ml-[2%] rounded-b-xl bg-gradient-to-b from-slate-200 to-slate-400 shadow-lg border-t border-slate-300 flex items-start justify-center">
                  <div className="w-16 h-1 rounded-b bg-slate-500/80" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Features Section (ROXCARE-Inspired Redesign, AAROVYA Palette) */}
      <FeaturesSection
        tr={tr}
        createLabel={t('createHealthLocker')}
        onScrollToRoles={() => scrollToSection('roles')}
      />

      {/* 4. User Roles Section (Alternating Editorial Showcases) */}
      <UserRolesSection tr={tr} />

      {/* 5. How It Works Section (Connected 6-Step Timeline) */}
      <HowItWorksSection tr={tr} />

      {/* 6. Security & Privacy Section (Dark Navy Band + Overlapping Pillar Cards) */}
      <SecuritySection tr={tr} />

      {/* 7. Compact Navy Public Footer */}
      <LandingFooter tr={tr} />
    </div>
  );
};
