import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderLock,
  UploadCloud,
  GitCommit,
  CalendarDays,
  Clock,
  ShieldAlert,
  Bot,
  Lock,
  ShieldCheck,
  Settings,
  Activity,
  History,
  ChevronDown,
  Microscope,
  Stethoscope,
  FileText,
  Bell,
  User,
  ClipboardList,
  Users,
  Building2,
  UserCheck,
  TestTube,
  MessageSquare,
  CheckCircle2,
  FlaskConical,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { BrandLogo } from '../common/BrandLogo';
import { UserRole } from '../../types';
import { getDashboardPathForRole } from '../../services/apiClient';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  onCloseMobile?: () => void;
  isDrawer?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onCloseMobile,
  isDrawer = false,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { role } = useAuth();
  const { tr } = useLanguage();
  const location = useLocation();

  const activeRole: UserRole = role || 'patient';

  const patientSections: NavSection[] = [
    {
      id: 'patient-overview',
      title: 'Overview',
      items: [
        { name: 'Dashboard', path: '/patient/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
        { name: 'My Health Profile', path: '/patient/profile', icon: <User className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'patient-records',
      title: 'Health Records',
      items: [
        { name: 'Health Locker', path: '/patient/health-locker', icon: <FolderLock className="w-[18px] h-[18px]" /> },
        { name: 'Upload Documents', path: '/patient/upload-record', icon: <UploadCloud className="w-[18px] h-[18px]" /> },
        { name: 'Medical Timeline', path: '/patient/timeline', icon: <GitCommit className="w-[18px] h-[18px]" /> },
        { name: 'Lab Reports', path: '/patient/lab-reports', icon: <Microscope className="w-[18px] h-[18px]" /> },
        { name: 'Medications', path: '/patient/prescriptions', icon: <FileText className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'patient-services',
      title: 'Healthcare Services',
      items: [
        { name: 'Appointments', path: '/patient/appointments', icon: <CalendarDays className="w-[18px] h-[18px]" /> },
        { name: 'Doctor Access', path: '/patient/access-requests', icon: <UserCheck className="w-[18px] h-[18px]" /> },
        { name: 'AI Assistant', path: '/patient/ai-assistant', icon: <Bot className="w-[18px] h-[18px]" /> },
        { name: 'Medicine Reminders', path: '/patient/medicine-reminders', icon: <Clock className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'patient-privacy',
      title: 'Privacy & Emergency',
      items: [
        { name: 'Sharing & Consent', path: '/patient/consent', icon: <Lock className="w-[18px] h-[18px]" /> },
        { name: 'Emergency QR & SOS', path: '/patient/emergency-profile', icon: <ShieldAlert className="w-[18px] h-[18px]" /> },
        { name: 'Account Settings', path: '/patient/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
      ],
    },
  ];

  const doctorSections: NavSection[] = [
    {
      id: 'doctor-overview',
      title: 'Overview',
      items: [
        { name: 'Dashboard', path: '/doctor/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
        { name: 'My Profile', path: '/doctor/profile', icon: <User className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'doctor-clinical',
      title: 'Clinical Services',
      items: [
        { name: 'Appointments', path: '/doctor/appointments', icon: <CalendarDays className="w-[18px] h-[18px]" /> },
        { name: 'Schedule & Availability', path: '/doctor/schedule', icon: <Clock className="w-[18px] h-[18px]" /> },
        { name: 'Consultations', path: '/doctor/consultations', icon: <Stethoscope className="w-[18px] h-[18px]" /> },
        { name: 'Authorized Patients', path: '/doctor/authorized-patients', icon: <Users className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'doctor-records',
      title: 'Medical Records',
      items: [
        { name: 'Patient Records', path: '/doctor/patient-records', icon: <FolderLock className="w-[18px] h-[18px]" /> },
        { name: 'Clinical Documentation', path: '/doctor/clinical-notes', icon: <ClipboardList className="w-[18px] h-[18px]" /> },
        { name: 'Prescriptions', path: '/doctor/prescriptions', icon: <FileText className="w-[18px] h-[18px]" /> },
        { name: 'Diagnostic Orders', path: '/doctor/diagnostic-orders', icon: <FlaskConical className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'doctor-access',
      title: 'Communication & Access',
      items: [
        { name: 'Messages', path: '/doctor/messages', icon: <MessageSquare className="w-[18px] h-[18px]" /> },
        { name: 'Consent Requests', path: '/doctor/access-requests', icon: <UserCheck className="w-[18px] h-[18px]" /> },
        { name: 'Verification & Settings', path: '/doctor/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
      ],
    },
  ];

  const labSections: NavSection[] = [
    {
      id: 'lab-overview',
      title: 'Laboratory Operations',
      items: [
        { name: 'Dashboard', path: '/laboratory/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
        { name: 'Laboratory Profile', path: '/laboratory/profile', icon: <Building2 className="w-[18px] h-[18px]" /> },
        { name: 'Diagnostic Orders', path: '/laboratory/test-requests', icon: <Microscope className="w-[18px] h-[18px]" /> },
        { name: 'Pending Tests', path: '/laboratory/pending-tests', icon: <Clock className="w-[18px] h-[18px]" /> },
        { name: 'Tests in Progress', path: '/laboratory/in-progress', icon: <TestTube className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'lab-reports',
      title: 'Reports & Verification',
      items: [
        { name: 'Upload Reports', path: '/laboratory/upload-report', icon: <UploadCloud className="w-[18px] h-[18px]" /> },
        { name: 'Report Verification', path: '/laboratory/report-verification', icon: <CheckCircle2 className="w-[18px] h-[18px]" /> },
        { name: 'Completed Reports', path: '/laboratory/report-history', icon: <History className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'lab-account',
      title: 'Compliance & Account',
      items: [
        { name: 'Notifications', path: '/laboratory/notifications', icon: <Bell className="w-[18px] h-[18px]" /> },
        { name: 'Verification Status', path: '/laboratory/verification', icon: <ShieldCheck className="w-[18px] h-[18px]" /> },
        { name: 'Account Settings', path: '/laboratory/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
      ],
    },
  ];

  const adminSections: NavSection[] = [
    {
      id: 'admin-overview',
      title: 'Overview & Users',
      items: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
        { name: 'User Management', path: '/admin/users', icon: <Users className="w-[18px] h-[18px]" /> },
        { name: 'Patient Accounts', path: '/admin/patients', icon: <User className="w-[18px] h-[18px]" /> },
        { name: 'Doctor Accounts', path: '/admin/doctors', icon: <Stethoscope className="w-[18px] h-[18px]" /> },
        { name: 'Laboratory Accounts', path: '/admin/laboratories', icon: <Microscope className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'admin-verification',
      title: 'Provider Verification',
      items: [
        { name: 'Doctor Verification', path: '/admin/verifications', icon: <ShieldCheck className="w-[18px] h-[18px]" /> },
        { name: 'Laboratory Verification', path: '/admin/lab-verifications', icon: <Building2 className="w-[18px] h-[18px]" /> },
        { name: 'Account Management', path: '/admin/accounts', icon: <UserCheck className="w-[18px] h-[18px]" /> },
      ],
    },
    {
      id: 'admin-security',
      title: 'Security & Governance',
      items: [
        { name: 'Audit Logs', path: '/admin/audit-logs', icon: <Activity className="w-[18px] h-[18px]" /> },
        { name: 'Security Monitoring', path: '/admin/security', icon: <Lock className="w-[18px] h-[18px]" /> },
        { name: 'System Settings', path: '/admin/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
        { name: 'Administrator Profile', path: '/admin/profile', icon: <User className="w-[18px] h-[18px]" /> },
      ],
    },
  ];

  const currentSections =
    activeRole === 'doctor'
      ? doctorSections
      : activeRole === 'laboratory'
      ? labSections
      : activeRole === 'admin'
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
    const initial: Record<string, boolean> = {};
    currentSections.forEach((sec) => {
      initial[sec.id] = true;
    });
    setOpenSections(initial);
  }, [activeRole]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const roleTitles: Record<UserRole, string> = {
    patient: 'Patient Portal',
    doctor: 'Doctor Workspace',
    laboratory: 'Laboratory Portal',
    admin: 'Admin Console',
  };

  const collapsed = isCollapsed && !isDrawer;

  return (
    <aside
      aria-label="Portal navigation"
      className={`${
        collapsed ? 'w-[76px]' : 'w-[256px]'
      } bg-sidebar text-sidebar-text flex flex-col h-full border-r border-sidebar-border select-none transition-all duration-200 flex-shrink-0`}
    >
      {/* Sidebar Header: Toggle icon on the left side of the Portal Name */}
      <div
        className={`h-12 py-2 border-b border-sidebar-border flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        {isDrawer ? (
          <BrandLogo
            size="sm"
            surface="dark"
            showSubtitle={false}
            linkTo={getDashboardPathForRole(activeRole)}
          />
        ) : collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white border border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Expand sidebar"
            title={`Expand ${roleTitles[activeRole]} sidebar`}
          >
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 w-full">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/25 transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Collapse sidebar"
                title="Collapse navigation sidebar"
              >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <p className="text-[14.5px] font-bold text-white tracking-tight truncate flex-1">
              {tr(roleTitles[activeRole])}
            </p>
            <span className="relative flex h-2.5 w-2.5 flex-shrink-0" title="Active Session">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </div>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2 focus:outline-none">
        {currentSections.map((section) => {
          const isOpen = collapsed ? true : !!openSections[section.id];
          const hasActiveChild = section.items.some((item) => location.pathname === item.path);

          return (
            <div
              key={section.id}
              className={`${
                !collapsed
                  ? 'rounded-xl bg-white/[0.07] px-1.5 pt-1 pb-1.5 space-y-0.5'
                  : 'space-y-1'
              }`}
            >
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    hasActiveChild
                      ? 'text-white bg-white/10'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  aria-expanded={isOpen}
                >
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.08em]">
                    {tr(section.title)}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 flex-shrink-0 ${
                      isOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}

              {isOpen && (
                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => onCloseMobile && onCloseMobile()}
                      title={collapsed ? tr(item.name) : undefined}
                      aria-label={tr(item.name)}
                      className={({ isActive }) =>
                        `group relative flex items-center ${
                          collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                        } min-h-[36px] py-1.5 text-[14px] leading-[1.35] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                          isActive
                            ? 'bg-sidebar-active text-sidebar-activeText font-semibold shadow-xs'
                            : 'text-sidebar-text font-medium hover:text-white hover:bg-sidebar-hover'
                        }`
                      }
                    >
                      <span className="flex-shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      {!collapsed && <span className="leading-snug">{tr(item.name)}</span>}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
