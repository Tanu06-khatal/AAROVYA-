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
      sidebarBg: 'bg-[#482B18]',
      activeNavBg: 'bg-[#9A3412]',
      pillClass: 'text-[#C2410C] bg-[#FFEDD5] border-[#F4C4A0]',
      title: 'Laboratory Portal',
      panelBg: 'bg-[#FAF5F0]',
      panelBorder: 'border-[#E7D5C4]',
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
      <section className="landing-section relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-white via-[#F8FAFC] to-[#DBEAFE]/50 border-b border-slate-200">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-200/25 blur-3xl" />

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
                    { id: 'laboratory', label: 'Lab View', active: 'bg-[#C2410C] text-white' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewRole(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                      previewRole === tab.id
                        ? `${tab.active} shadow-xs`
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
                                stroke="#16734F"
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

      {/* 3. Feature Strip */}
      <section id="features" className="landing-section py-12 bg-white border-b border-slate-200">
        <div className="landing-container">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="type-landing-section">{tr('Core Platform Capabilities')}</h2>
            <p className="type-landing-desc mt-2">
              {tr('Structured tools for organizing health documents and coordinating care across portals.')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Digital Health Locker',
                desc: 'Store lab reports, prescriptions, discharge summaries, and vaccination records in categorized folders.',
                icon: <FolderLock className="w-6 h-6 text-primary" />,
              },
              {
                title: 'Document Upload & OCR',
                desc: 'Upload medical PDFs and images with structured text extraction and timeline indexing.',
                icon: <FileSearch className="w-6 h-6 text-primary" />,
              },
              {
                title: 'Consent-Based Sharing',
                desc: 'Grant doctors time-bound access to selected records and revoke permissions anytime.',
                icon: <Share2 className="w-6 h-6 text-primary" />,
              },
              {
                title: 'Doctor & Lab Coordination',
                desc: 'Connect appointments, clinical notes, prescriptions, and laboratory test orders seamlessly.',
                icon: <Stethoscope className="w-6 h-6 text-primary" />,
              },
              {
                title: 'Emergency Profile & QR',
                desc: 'Configure essential emergency contacts, allergies, and blood group details for urgent access.',
                icon: <QrCode className="w-6 h-6 text-primary" />,
              },
              {
                title: 'Auditable Access History',
                desc: 'Track record views, consent approvals, and administrative verification events transparently.',
                icon: <ShieldCheck className="w-6 h-6 text-primary" />,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="group p-6 rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 border-t-4 border-t-primary hover:border-primary hover:bg-white hover:-translate-y-1 shadow-card hover:shadow-elevated transition-all duration-200"
              >
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 w-fit mb-3.5 transition-transform group-hover:scale-105" aria-hidden="true">
                  {card.icon}
                </div>
                <h3 className="type-card-heading">{tr(card.title)}</h3>
                <p className="type-card-desc mt-1.5">{tr(card.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Role Ecosystem Section */}
      <section id="roles" className="landing-section py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="landing-container">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
            <h2 className="type-landing-section">{tr('Designed for Every Healthcare Role')}</h2>
            <p className="type-landing-desc">
              {tr('Dedicated portals with tailored workflows for patients, physicians, and diagnostic laboratories.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Patient — Green */}
            <div className="p-6 sm:p-7 rounded-2xl border-2 border-[#A7D7BE] border-t-4 border-t-[#16734F] bg-white shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-[#E8F5EE] text-[#16734F] w-fit border border-[#C8DDD1]">
                  <Users className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="type-role-card-heading">{tr('Patient Portal')}</h3>
                <p className="type-role-card-desc">
                  {tr('Centralized health records locker for personal medical documents, appointments, and sharing control.')}
                </p>
                <ul className="space-y-2 text-sm text-textPrimary pt-2 border-t border-slate-200">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#16734F] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Organize medical records and lab reports')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#16734F] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Track medical timeline and medications')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#16734F] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Approve or revoke doctor access anytime')}</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-200">
                <Link to="/auth/user/login/patient">
                  <button
                    type="button"
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#16734F] hover:bg-[#125C40] text-white font-semibold text-sm transition-colors"
                  >
                    {tr('Patient Sign In')}
                  </button>
                </Link>
              </div>
            </div>

            {/* Doctor — Clinical Blue */}
            <div className="p-6 sm:p-7 rounded-2xl border-2 border-[#9AD0EC] border-t-4 border-t-[#0369A1] bg-white shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-[#E0F2FE] text-[#0369A1] w-fit border border-[#C8DCE8]">
                  <Stethoscope className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="type-role-card-heading">{tr('Doctor Portal')}</h3>
                <p className="type-role-card-desc">
                  {tr('Clinical workspace for verified physicians to manage appointments, notes, and authorized records.')}
                </p>
                <ul className="space-y-2 text-sm text-textPrimary pt-2 border-t border-slate-200">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0369A1] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('View patient records with active consent')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0369A1] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Manage appointments and availability')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0369A1] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Issue prescriptions and diagnostic orders')}</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-200">
                <Link to="/auth/user/login/doctor">
                  <button
                    type="button"
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white font-semibold text-sm transition-colors"
                  >
                    {tr('Doctor Sign In')}
                  </button>
                </Link>
              </div>
            </div>

            {/* Laboratory — Diagnostic Orange */}
            <div className="p-6 sm:p-7 rounded-2xl border-2 border-[#F4C4A0] border-t-4 border-t-[#C2410C] bg-white shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-[#FFEDD5] text-[#C2410C] w-fit border border-[#E7D5C4]">
                  <Microscope className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="type-role-card-heading">{tr('Laboratory Staff')}</h3>
                <p className="type-role-card-desc">
                  {tr('Diagnostic operations hub for managing assigned test requisitions and publishing verified reports.')}
                </p>
                <ul className="space-y-2 text-sm text-textPrimary pt-2 border-t border-slate-200">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C2410C] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Process assigned diagnostic orders')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C2410C] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Track specimen and testing progress')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C2410C] flex-shrink-0 mt-1" aria-hidden="true" />
                    <span>{tr('Verify and publish laboratory reports')}</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-200">
                <Link to="/auth/user/login/laboratory">
                  <button
                    type="button"
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white font-semibold text-sm transition-colors"
                  >
                    {tr('Laboratory Sign In')}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section id="how-it-works" className="landing-section py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="landing-container space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="type-landing-section">{tr('How AAROVYA Works')}</h2>
            <p className="type-landing-desc mt-2">
              {tr('A clear, four-step workflow to organize and share healthcare records safely.')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {[
              {
                step: 'Step 1',
                title: 'Create Your Account',
                desc: 'Register with your email and mobile number under your healthcare role.',
                icon: <UserCheck className="w-5 h-5 text-primary" />,
              },
              {
                step: 'Step 2',
                title: 'Complete Your Profile',
                desc: 'Add demographic details, emergency contacts, or clinical credentials.',
                icon: <HeartPulse className="w-5 h-5 text-primary" />,
              },
              {
                step: 'Step 3',
                title: 'Organize Records',
                desc: 'Upload prescriptions and lab reports into categorized health folders.',
                icon: <FolderLock className="w-5 h-5 text-primary" />,
              },
              {
                step: 'Step 4',
                title: 'Share With Consent',
                desc: 'Grant time-limited permissions to authorized doctors and track access.',
                icon: <Share2 className="w-5 h-5 text-primary" />,
              },
            ].map((st) => (
              <div
                key={st.step}
                className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-primary px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200">
                      {tr(st.step)}
                    </span>
                    <div className="p-2 rounded-lg bg-white border border-slate-200" aria-hidden="true">
                      {st.icon}
                    </div>
                  </div>
                  <h3 className="type-card-heading mb-1.5">{tr(st.title)}</h3>
                  <p className="type-card-desc">{tr(st.desc)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Security & Privacy */}
      <section id="security" className="landing-section py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="landing-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="type-landing-section">{tr('Security & Privacy Controls')}</h2>
            <p className="type-landing-desc mt-2">
              {tr('Built around role separation, explicit patient consent, and traceable access.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white border border-slate-300 shadow-card space-y-3">
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 w-fit">
                <ShieldCheck className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <h3 className="type-card-heading">{tr('Consent-Based Access')}</h3>
              <p className="type-card-desc">
                {tr('Clinicians only view patient records when an active patient consent grant is in place.')}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-300 shadow-card space-y-3">
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 w-fit">
                <Key className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <h3 className="type-card-heading">{tr('Time-Bound Permissions')}</h3>
              <p className="type-card-desc">
                {tr('Configure expiration dates and view or download permissions for every shared record.')}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-300 shadow-card space-y-3">
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 w-fit">
                <History className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <h3 className="type-card-heading">{tr('Access Audit Trail')}</h3>
              <p className="type-card-desc">
                {tr('Every record access, sharing action, and verification change is logged for accountability.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="landing-section py-16 bg-white border-b border-slate-200 text-center">
        <div className="landing-container max-w-3xl mx-auto space-y-5">
          <h2 className="type-landing-section">
            {tr('Organize Your Healthcare Records with AAROVYA')}
          </h2>
          <p className="type-landing-desc">
            {tr('Create your account or sign in to access your role-specific healthcare portal.')}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/auth" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" fullWidth rightIcon={<ArrowRight className="w-4 h-4" />}>
                {t('createHealthLocker')}
              </Button>
            </Link>
            <Link to="/auth" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" fullWidth>
                {t('signIn')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Compact Public Footer */}
      <footer className="landing-section bg-[#102A43] text-slate-200 py-8 border-t border-slate-800">
        <div className="landing-container space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" surface="dark" linkTo="/" />
              <span className="text-xs sm:text-[13px] text-slate-300">
                {tr('Unified Digital Health Locker & Healthcare Coordination Platform')}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 text-[13px] text-slate-300 font-medium">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/auth/admin/login"
                className="inline-flex items-center gap-1.5 pl-4 border-l border-slate-700 text-slate-200 hover:text-white transition-colors"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Admin Portal')}</span>
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} AAROVYA. {tr('All rights reserved.')}
          </div>
        </div>
      </footer>
    </div>
  );
};
