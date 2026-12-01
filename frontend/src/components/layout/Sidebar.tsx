import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderLock,
  UploadCloud,
  FileCheck2,
  Share2,
  UserCheck,
  GitCommit,
  CalendarDays,
  FileText,
  Clock,
  ShieldAlert,
  Users,
  MapPin,
  Building2,
  Bot,
  Lock,
  Download,
  ShieldCheck,
  Syringe,
  Calendar,
  Receipt,
  LineChart,
  Settings,
  Stethoscope,
  Microscope,
  Activity,
  History,
  ChevronDown,
  BarChart3,
  Shield,
  FileSpreadsheet,
  Bell,
  User,
  ClipboardList,
  AlertCircle,
  CreditCard,
  Database,
  Archive,
  TestTube,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  badge?: string;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<{ onCloseMobile?: () => void; isDrawer?: boolean }> = ({
  onCloseMobile,
  isDrawer = false,
}) => {
  const { role } = useAuth();
  const location = useLocation();

  // ==========================================
  // PATIENT PORTAL NAVIGATION
  // Covers: Home, My Health Profile, Health Locker, AI Assistant, Appointments,
  // Labs, Medications, Emergency, Profile, Sharing & Consent, Notifications, Settings.
  // Preserves 100% of existing routes and modules.
  // ==========================================
  const patientSections: NavSection[] = [
    {
      id: 'patient-primary',
      title: 'Clinical & Health Locker',
      items: [
        { name: 'Home', path: '/patient/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { name: 'My Health Profile', path: '/profile/edit', icon: <User className="w-4 h-4" /> },
        { name: 'Health Locker', path: '/patient/health-locker', icon: <FolderLock className="w-4 h-4" />, badge: '42' },
        { name: 'AI Assistant', path: '/patient/ai-assistant', icon: <Bot className="w-4 h-4 text-emerald-400" /> },
        { name: 'Appointments', path: '/patient/appointments', icon: <CalendarDays className="w-4 h-4" /> },
        { name: 'Labs & Verification', path: '/patient/document-verification', icon: <Microscope className="w-4 h-4" /> },
        { name: 'Medications', path: '/patient/prescriptions', icon: <FileText className="w-4 h-4" /> },
        { name: 'Emergency SOS', path: '/patient/emergency-profile', icon: <ShieldAlert className="w-4 h-4 text-rose-400" /> },
      ],
    },
    {
      id: 'patient-records-management',
      title: 'Records & Ingestion',
      items: [
        { name: 'Upload & Extract (OCR)', path: '/patient/upload-record', icon: <UploadCloud className="w-4 h-4" /> },
        { name: 'Unified Timeline', path: '/patient/timeline', icon: <GitCommit className="w-4 h-4" /> },
        { name: 'Medicine Reminders', path: '/patient/medicine-reminders', icon: <Clock className="w-4 h-4" /> },
        { name: 'Doctor Access', path: '/patient/access-requests', icon: <UserCheck className="w-4 h-4" />, badge: '2' },
      ],
    },
    {
      id: 'patient-services-sharing',
      title: 'Services & Sovereignty',
      items: [
        { name: 'Sharing & Consent', path: '/patient/consent', icon: <Lock className="w-4 h-4" /> },
        { name: 'Share Records', path: '/patient/share-records', icon: <Share2 className="w-4 h-4" /> },
        { name: 'Family Health Hub', path: '/patient/family', icon: <Users className="w-4 h-4" /> },
        { name: 'Nearby Facilities', path: '/patient/nearby-hospitals', icon: <MapPin className="w-4 h-4" /> },
        { name: 'Government Schemes', path: '/patient/government-schemes', icon: <Building2 className="w-4 h-4" /> },
      ],
    },
    {
      id: 'patient-tracking-settings',
      title: 'Tracking & System',
      items: [
        { name: 'Health Analytics', path: '/patient/analytics', icon: <LineChart className="w-4 h-4" /> },
        { name: 'Insurance & Claims', path: '/patient/insurance', icon: <ShieldCheck className="w-4 h-4" /> },
        { name: 'Vaccination Tracker', path: '/patient/vaccinations', icon: <Syringe className="w-4 h-4" /> },
        { name: 'Healthcare Calendar', path: '/patient/calendar', icon: <Calendar className="w-4 h-4" /> },
        { name: 'Medical Expenses', path: '/patient/expenses', icon: <Receipt className="w-4 h-4" /> },
        { name: 'Export Records', path: '/patient/export', icon: <Download className="w-4 h-4" /> },
        { name: 'Notifications', path: '/patient/notifications', icon: <Bell className="w-4 h-4" /> },
        { name: 'Settings & Security', path: '/patient/settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  // ==========================================
  // DOCTOR WORKSPACE NAVIGATION
  // Covers: Dashboard, Schedule, Consultations, Authorized Patient Context,
  // Clinical Notes, Prescriptions / Referrals, Messages, Verification / Profile.
  // ==========================================
  const doctorSections: NavSection[] = [
    {
      id: 'doctor-clinical-core',
      title: 'Clinical Operations',
      items: [
        { name: 'Dashboard', path: '/doctor/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { name: 'Schedule', path: '/doctor/appointments', icon: <CalendarDays className="w-4 h-4" /> },
        { name: 'Consultations', path: '/doctor/consultations', icon: <Stethoscope className="w-4 h-4" /> },
      ],
    },
    {
      id: 'doctor-patient-context',
      title: 'Patient Records & Context',
      items: [
        { name: 'Authorized Patient Context', path: '/doctor/patient-records', icon: <FolderLock className="w-4 h-4" /> },
        { name: 'Clinical Documentation', path: '/doctor/prescriptions', icon: <ClipboardList className="w-4 h-4" /> },
        { name: 'Prescriptions / Referrals', path: '/doctor/prescriptions', icon: <FileText className="w-4 h-4" /> },
      ],
    },
    {
      id: 'doctor-communications',
      title: 'Coordination & Verification',
      items: [
        { name: 'Messages & Requests', path: '/doctor/access-requests', icon: <UserCheck className="w-4 h-4" />, badge: '3' },
        { name: 'Verification / Profile', path: '/profile/edit', icon: <ShieldCheck className="w-4 h-4 text-sky-400" /> },
      ],
    },
  ];

  // ==========================================
  // LABORATORY DIAGNOSTICS NAVIGATION
  // Covers: Dashboard, Test Catalog, Bookings, Specimen Tracking,
  // Result Validation, Reports, Service Issues, Organization Settings.
  // ==========================================
  const labSections: NavSection[] = [
    {
      id: 'lab-operations-core',
      title: 'Diagnostic Requisitions',
      items: [
        { name: 'Dashboard', path: '/laboratory/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { name: 'Test Catalog', path: '/laboratory/test-requests#catalog', icon: <TestTube className="w-4 h-4" /> },
        { name: 'Bookings & Orders', path: '/laboratory/test-requests', icon: <Microscope className="w-4 h-4" />, badge: '4' },
      ],
    },
    {
      id: 'lab-specimens-results',
      title: 'Specimens & Results',
      items: [
        { name: 'Specimen Tracking', path: '/laboratory/test-requests#specimens', icon: <Activity className="w-4 h-4" /> },
        { name: 'Result Validation', path: '/laboratory/upload-report', icon: <UploadCloud className="w-4 h-4" /> },
        { name: 'Reports & Signatures', path: '/laboratory/report-history', icon: <History className="w-4 h-4" /> },
      ],
    },
    {
      id: 'lab-governance-settings',
      title: 'Diagnostics Governance',
      items: [
        { name: 'Service Issues', path: '/laboratory/dashboard#issues', icon: <AlertCircle className="w-4 h-4 text-amber-400" /> },
        { name: 'Organization Settings', path: '/laboratory/dashboard#settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  // ==========================================
  // ADMINISTRATOR GOVERNANCE NAVIGATION
  // Covers: Governance Dashboard, Verification, Cases / Appeals, Finance,
  // Security & Privacy, AI Governance, Notifications, Directory / Content, Audit, Retention.
  // ==========================================
  const adminSections: NavSection[] = [
    {
      id: 'admin-governance-primary',
      title: 'National Health Grid Governance',
      items: [
        { name: 'Governance Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { name: 'Verification & Licensing', path: '/admin/verifications', icon: <ShieldCheck className="w-4 h-4" />, badge: '32' },
        { name: 'Cases / Appeals', path: '/admin/verifications#appeals', icon: <Shield className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-security-compliance',
      title: 'Security, Privacy & Audit',
      items: [
        { name: 'Security & Privacy', path: '/admin/audit-logs', icon: <Lock className="w-4 h-4" /> },
        { name: 'Audit Logs', path: '/admin/audit-logs#audit', icon: <Activity className="w-4 h-4" /> },
        { name: 'Retention Policies', path: '/admin/settings#retention', icon: <Archive className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-intelligence-directory',
      title: 'AI Governance & Operations',
      items: [
        { name: 'AI Governance', path: '/admin/dashboard#ai-intelligence', icon: <Bot className="w-4 h-4 text-blue-400" /> },
        { name: 'Finance & Tariffs', path: '/admin/dashboard#finance', icon: <CreditCard className="w-4 h-4" /> },
        { name: 'Directory / Content', path: '/admin/verifications#directory', icon: <Building2 className="w-4 h-4" /> },
        { name: 'Notifications & Alerts', path: '/admin/dashboard#notifications', icon: <Bell className="w-4 h-4" /> },
        { name: 'System Settings', path: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const currentSections =
    role === 'doctor'
      ? doctorSections
      : role === 'laboratory'
      ? labSections
      : role === 'admin'
      ? adminSections
      : patientSections;

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    currentSections.forEach((sec) => {
      initial[sec.id] = true;
    });
    return initial;
  });

  useEffect(() => {
    currentSections.forEach((section) => {
      const isMatch = section.items.some((item) => {
        const itemBasePath = item.path.split('#')[0];
        return location.pathname === itemBasePath || location.pathname.startsWith(itemBasePath + '/');
      });
      if (isMatch) {
        setOpenSections((prev) => ({ ...prev, [section.id]: true }));
      }
    });
  }, [location.pathname, role]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleNavClick = (path: string, e?: React.MouseEvent) => {
    if (onCloseMobile) onCloseMobile();
    if (path.includes('#')) {
      const [pathname, hash] = path.split('#');
      if (location.pathname === pathname) {
        e?.preventDefault();
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  };

  const roleTitles: Record<string, string> = {
    patient: 'Patient Portal',
    doctor: 'Doctor Workspace',
    laboratory: 'Diagnostics Hub',
    admin: 'Admin Console',
  };

  return (
    <aside className="w-64 sm:w-68 bg-sidebar text-sidebar-text flex flex-col h-full border-r border-sidebar-border select-none transition-colors duration-200">
      {/* Sidebar Header: Compact portal identity */}
      <div className="px-5 py-4 border-b border-sidebar-border flex items-center justify-between flex-shrink-0">
        {isDrawer ? (
          <BrandLogo size="sm" showSubtitle={false} linkTo={role === 'patient' ? '/patient/dashboard' : `/${role}/dashboard`} />
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 border border-primary/30">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                {roleTitles[role] || 'AAROVYA Portal'}
              </p>
              <p className="text-[10px] text-slate-400 font-medium">National Health Grid</p>
            </div>
          </div>
        )}
      </div>

      {/* Accordion Navigation Groups - Independent Vertical Scrolling */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3.5 focus:outline-none">
        {currentSections.map((section) => {
          const isOpen = !!openSections[section.id];
          const hasActiveChild = section.items.some((item) => {
            const itemBase = item.path.split('#')[0];
            return location.pathname === itemBase;
          });

          return (
            <div key={section.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  hasActiveChild ? 'text-white font-bold bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
              >
                <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider group-hover:text-white transition-colors truncate">
                  {section.title}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 group-hover:text-white transition-transform duration-200 flex-shrink-0 ${
                    isOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="space-y-0.5 pt-0.5 pl-1 animate-in fade-in-0 duration-150">
                  {section.items.map((item) => {
                    const isHashLink = item.path.includes('#');
                    const [basePath, hash] = item.path.split('#');
                    const isActive = isHashLink
                      ? location.pathname === basePath && location.hash === `#${hash}`
                      : location.pathname === item.path;

                    return (
                      <NavLink
                        key={item.name + item.path}
                        to={item.path}
                        onClick={(e) => handleNavClick(item.path, e)}
                        className={({ isActive: routerActive }) => {
                          const active = isHashLink ? isActive : routerActive;
                          return `flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            active
                              ? 'bg-primary text-white shadow-sm font-bold'
                              : 'text-slate-300 hover:text-white hover:bg-sidebar-hover'
                          }`;
                        }}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>
                          <span className="truncate">{item.name}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              location.pathname === item.path
                                ? 'bg-white/20 text-white'
                                : 'bg-primary/20 text-white border border-primary/30'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3.5 border-t border-sidebar-border bg-black/15 text-[11px] text-slate-400 flex items-center justify-between flex-shrink-0">
        <div>
          <p className="font-semibold text-slate-200 text-xs">AAROVYA Health Grid</p>
          <p className="text-[10px] text-slate-400">ABDM & HIPAA Level 5</p>
        </div>
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="System Status: Nominal" />
      </div>
    </aside>
  );
};
