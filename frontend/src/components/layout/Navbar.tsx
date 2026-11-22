import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Menu,
  Shield,
  User,
  LogOut,
  ChevronDown,
  Settings,
  ShieldCheck,
  Activity,
  CheckCircle2,
  Calendar,
  FileText,
  FolderLock,
  Microscope,
  Stethoscope,
  Heart,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { UserRole } from '../../types';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, role, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowProfileMenu(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const roleLabels: Record<UserRole, { label: string; badge: string; icon: React.ReactNode }> = {
    patient: {
      label: 'Patient Portal',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <Heart className="w-3.5 h-3.5 text-emerald-600" />,
    },
    doctor: {
      label: 'Doctor Workspace',
      badge: 'bg-sky-50 text-sky-800 border-sky-200',
      icon: <Stethoscope className="w-3.5 h-3.5 text-sky-600" />,
    },
    laboratory: {
      label: 'Diagnostics Hub',
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <Microscope className="w-3.5 h-3.5 text-amber-600" />,
    },
    admin: {
      label: 'Admin Console',
      badge: 'bg-blue-100 text-blue-900 border-blue-300 font-bold',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />,
    },
  };

  const currentRoleMeta = roleLabels[role] || roleLabels.patient;

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-borderLight h-16 flex items-center px-4 sm:px-6 lg:px-8 justify-between select-none shadow-xs w-full transition-colors flex-shrink-0">
      {/* Left: Mobile hamburger & Official Brand Logo */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 rounded-xl text-textSecondary hover:text-navy hover:bg-slate-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <BrandLogo
          size="sm"
          showSubtitle={false}
          linkTo={role === 'patient' ? '/patient/dashboard' : `/${role}/dashboard`}
        />

        {/* Current Active Role Badge / Identification */}
        {role === 'admin' ? (
          <div className="hidden sm:flex flex-col border-l border-slate-200 pl-3">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-navy text-xs sm:text-sm tracking-tight">Admin Console</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-600" />
                Clearance Level 5
              </span>
            </div>
            <span className="text-[10px] text-textSecondary font-medium hidden md:inline truncate max-w-xs">
              National Health Grid Governance & Telemetry
            </span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-3">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${currentRoleMeta.badge}`}>
              {currentRoleMeta.icon}
              <span>{currentRoleMeta.label}</span>
            </span>
          </div>
        )}
      </div>

      {/* Right Actions: Role Quick Pills, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Patient: Emergency QR quick button */}
        {role === 'patient' && (
          <Link
            to="/patient/emergency-profile"
            className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-danger hover:bg-rose-100 rounded-xl text-xs font-bold border border-rose-200 transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-danger" />
            <span>Emergency QR</span>
          </Link>
        )}

        {/* Doctor: Quick Clinical Status */}
        {role === 'doctor' && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-sky-800">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            <span>OPD Clinical Session: <strong className="font-bold">Active</strong></span>
          </div>
        )}

        {/* Laboratory: Quick Diagnostic Hub Status */}
        {role === 'laboratory' && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>NABL Diagnostic Hub: <strong className="font-bold">Ready</strong></span>
          </div>
        )}

        {/* Admin: Quick Telemetry Pill */}
        {role === 'admin' && (
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Grid Status: <strong className="text-emerald-700 font-bold">Operational</strong></span>
          </div>
        )}

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-textSecondary hover:text-navy hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
            title="System Notifications & Alerts"
            aria-expanded={showNotifications}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-borderLight rounded-2xl shadow-elevated p-3 z-50 animate-in fade-in-0 zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-borderLight mb-2 px-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-navy">
                    {role === 'admin' ? 'Administrative Alerts' : 'Notifications'}
                  </h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-primary text-white font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <Link
                  to={
                    role === 'admin'
                      ? '/admin/audit-logs'
                      : role === 'patient'
                      ? '/patient/notifications'
                      : `/${role}/dashboard`
                  }
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  {role === 'admin' ? 'View Full Audit' : 'View All'}
                </Link>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {notifications.slice(0, 4).map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => markAsRead(notif.id)}
                    className={`p-2.5 rounded-xl cursor-pointer transition-colors text-left text-xs ${
                      !notif.read ? 'bg-primary-50/50 hover:bg-primary-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-navy">{notif.title}</span>
                      <span className="text-[10px] text-textSecondary">{notif.timestamp}</span>
                    </div>
                    <p className="text-textSecondary mt-1 line-clamp-2">{notif.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Administrator / User Profile Menu with Single Chevron */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-expanded={showProfileMenu}
          >
            <div className="relative">
              <img
                src={
                  user?.avatar ||
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
                }
                alt={user?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20"
              />
              {role === 'admin' && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-blue-600 rounded-full border-2 border-white flex items-center justify-center text-[7px] text-white font-bold">
                  ✓
                </span>
              )}
            </div>

            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-navy leading-tight truncate max-w-[130px]">
                {user?.name || (role === 'admin' ? 'Dr. Rajesh Varma' : 'User')}
              </span>
              <span className="text-[10px] text-textSecondary capitalize truncate max-w-[130px]">
                {role === 'admin' ? 'Super Administrator' : roleLabels[role]?.label || user?.role}
              </span>
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-textSecondary hidden md:block transition-transform duration-200 ${
                showProfileMenu ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-borderLight rounded-2xl shadow-elevated p-2 z-50 animate-in fade-in-0 zoom-in-95">
              <div className="p-2.5 border-b border-borderLight mb-1 bg-slate-50/70 rounded-xl">
                <p className="text-xs font-bold text-navy">
                  {user?.name || (role === 'admin' ? 'Dr. Rajesh Varma' : 'User')}
                </p>
                <p className="text-[11px] text-textSecondary truncate">{user?.email || 'user@aarovya.health'}</p>
                {role === 'admin' ? (
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                    Clearance Level 5 · Super Admin
                  </span>
                ) : user?.bloodGroup ? (
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-danger border border-rose-100">
                    Blood Group: {user.bloodGroup}
                  </span>
                ) : null}
              </div>

              {/* Role-Specific Profile Dropdown Links */}
              {role === 'admin' ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Activity className="w-4 h-4 text-primary" />
                    <span>Executive Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/verifications"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Practitioner Verifications</span>
                  </Link>
                  <Link
                    to="/admin/audit-logs"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span>System Audit Trail</span>
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Settings className="w-4 h-4 text-textSecondary" />
                    <span>Governance Settings</span>
                  </Link>
                </>
              ) : role === 'doctor' ? (
                <>
                  <Link
                    to="/doctor/dashboard"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Stethoscope className="w-4 h-4 text-primary" />
                    <span>Doctor Workspace</span>
                  </Link>
                  <Link
                    to="/doctor/patient-records"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <FolderLock className="w-4 h-4 text-sky-600" />
                    <span>Patient Records Vault</span>
                  </Link>
                  <Link
                    to="/doctor/prescriptions"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Prescription Console</span>
                  </Link>
                </>
              ) : role === 'laboratory' ? (
                <>
                  <Link
                    to="/laboratory/dashboard"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Microscope className="w-4 h-4 text-primary" />
                    <span>Diagnostics Hub</span>
                  </Link>
                  <Link
                    to="/laboratory/test-requests"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-amber-600" />
                    <span>Test Requisitions</span>
                  </Link>
                  <Link
                    to="/laboratory/upload-report"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Upload & Sign Report</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/profile/edit"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <User className="w-4 h-4 text-textSecondary" />
                    <span>My Health Profile</span>
                  </Link>
                  <Link
                    to="/patient/health-locker"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <FolderLock className="w-4 h-4 text-primary" />
                    <span>Digital Health Locker</span>
                  </Link>
                  <Link
                    to="/patient/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-navy hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Settings className="w-4 h-4 text-textSecondary" />
                    <span>Account & Privacy</span>
                  </Link>
                </>
              )}

              <div className="border-t border-borderLight my-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-danger hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4 text-danger" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
