import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Bell,
  Menu,
  Shield,
  User,
  LogOut,
  ChevronDown,
  Settings,
  Lock,
  KeyRound,
  Search,
  Calendar,
  UploadCloud,
  ShieldCheck,
  FileCheck2,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSelector } from '../common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationItem, UserRole } from '../../types';
import { getDashboardPathForRole, getLoginPathForRole } from '../../services/apiClient';

interface NavbarProps {
  onToggleMobileDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileDrawer,
}) => {
  const { user, role, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t, tr } = useLanguage();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const activeRole: UserRole = role || 'patient';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowProfileMenu(false);
        setShowNotifications(false);
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const roleConfig: Record<
    UserRole,
    {
      portalName: string;
      roleLabel: string;
      profilePath: string;
      settingsPath: string;
      privacyPath: string;
      passwordPath: string;
      notificationsPath: string;
    }
  > = {
    patient: {
      portalName: 'Patient Portal',
      roleLabel: 'Patient',
      profilePath: '/patient/profile',
      settingsPath: '/patient/settings',
      privacyPath: '/patient/consent',
      passwordPath: '/patient/settings#security',
      notificationsPath: '/patient/notifications',
    },
    doctor: {
      portalName: 'Doctor Workspace',
      roleLabel: 'Doctor',
      profilePath: '/doctor/profile',
      settingsPath: '/doctor/settings',
      privacyPath: '/doctor/access-requests',
      passwordPath: '/doctor/settings',
      notificationsPath: '/doctor/access-requests',
    },
    laboratory: {
      portalName: 'Laboratory Portal',
      roleLabel: 'Laboratory Staff',
      profilePath: '/laboratory/profile',
      settingsPath: '/laboratory/settings',
      privacyPath: '/laboratory/verification',
      passwordPath: '/laboratory/settings',
      notificationsPath: '/laboratory/notifications',
    },
    admin: {
      portalName: 'Administrator Console',
      roleLabel: 'Administrator',
      profilePath: '/admin/profile',
      settingsPath: '/admin/settings',
      privacyPath: '/admin/security',
      passwordPath: '/admin/settings',
      notificationsPath: '/admin/audit-logs',
    },
  };

  const quickSearchItems = useMemo(() => {
    const byRole: Record<UserRole, { label: string; path: string }[]> = {
      patient: [
        { label: 'Dashboard', path: '/patient/dashboard' },
        { label: 'Health Locker', path: '/patient/health-locker' },
        { label: 'Upload Documents', path: '/patient/upload-record' },
        { label: 'Medical Timeline', path: '/patient/timeline' },
        { label: 'Lab Reports', path: '/patient/lab-reports' },
        { label: 'Appointments', path: '/patient/appointments' },
        { label: 'Medications & Prescriptions', path: '/patient/prescriptions' },
        { label: 'Sharing & Consent', path: '/patient/consent' },
        { label: 'Emergency QR & SOS', path: '/patient/emergency-profile' },
        { label: 'AI Assistant', path: '/patient/ai-assistant' },
      ],
      doctor: [
        { label: 'Dashboard', path: '/doctor/dashboard' },
        { label: 'Appointments', path: '/doctor/appointments' },
        { label: 'Schedule & Availability', path: '/doctor/schedule' },
        { label: 'Consultations', path: '/doctor/consultations' },
        { label: 'Authorized Patients', path: '/doctor/authorized-patients' },
        { label: 'Patient Records', path: '/doctor/patient-records' },
        { label: 'Clinical Documentation', path: '/doctor/clinical-notes' },
        { label: 'Prescriptions', path: '/doctor/prescriptions' },
        { label: 'Diagnostic Orders', path: '/doctor/diagnostic-orders' },
        { label: 'Consent Requests', path: '/doctor/access-requests' },
      ],
      laboratory: [
        { label: 'Dashboard', path: '/laboratory/dashboard' },
        { label: 'Diagnostic Orders', path: '/laboratory/test-requests' },
        { label: 'Pending Tests', path: '/laboratory/pending-tests' },
        { label: 'Tests in Progress', path: '/laboratory/in-progress' },
        { label: 'Upload Reports', path: '/laboratory/upload-report' },
        { label: 'Report Verification', path: '/laboratory/report-verification' },
        { label: 'Completed Reports', path: '/laboratory/report-history' },
        { label: 'Laboratory Profile', path: '/laboratory/profile' },
      ],
      admin: [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'User Management', path: '/admin/users' },
        { label: 'Patient Accounts', path: '/admin/patients' },
        { label: 'Doctor Accounts', path: '/admin/doctors' },
        { label: 'Laboratory Accounts', path: '/admin/laboratories' },
        { label: 'Doctor Verification', path: '/admin/verifications' },
        { label: 'Laboratory Verification', path: '/admin/lab-verifications' },
        { label: 'Audit Logs', path: '/admin/audit-logs' },
        { label: 'Security Monitoring', path: '/admin/security' },
        { label: 'System Settings', path: '/admin/settings' },
      ],
    };

    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return byRole[activeRole].filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        tr(item.label).toLowerCase().includes(q)
    );
  }, [activeRole, searchQuery, tr]);

  const currentConfig = roleConfig[activeRole];
  const displayName = user?.name || currentConfig.roleLabel;
  const displayEmail = user?.email || '';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'U';

  const handleSignOut = () => {
    setShowProfileMenu(false);
    const targetLogin = getLoginPathForRole(activeRole);
    logout();
    navigate(targetLogin, { replace: true });
  };

  const handleSearchSelect = (path: string) => {
    setSearchQuery('');
    setShowSearchResults(false);
    navigate(path);
  };

  const getNotifStyle = (category: NotificationItem['category']) => {
    switch (category) {
      case 'appointment':
        return {
          accent: 'border-l-4 border-l-sky-600',
          iconBg: 'bg-sky-50 text-sky-700 border-sky-200',
          tagBg: 'bg-sky-50 text-sky-800 border-sky-200',
          tagLabel: 'Appointment',
          icon: <Calendar className="w-4 h-4" aria-hidden="true" />,
        };
      case 'record':
        return {
          accent: 'border-l-4 border-l-emerald-600',
          iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          tagBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          tagLabel: 'Record',
          icon: <FileCheck2 className="w-4 h-4" aria-hidden="true" />,
        };
      case 'access':
        return {
          accent: 'border-l-4 border-l-amber-500',
          iconBg: 'bg-amber-50 text-amber-700 border-amber-200',
          tagBg: 'bg-amber-50 text-amber-800 border-amber-200',
          tagLabel: 'Access Request',
          icon: <UserCheck className="w-4 h-4" aria-hidden="true" />,
        };
      case 'security':
        return {
          accent: 'border-l-4 border-l-rose-600',
          iconBg: 'bg-rose-50 text-rose-700 border-rose-200',
          tagBg: 'bg-rose-50 text-rose-800 border-rose-200',
          tagLabel: 'Security',
          icon: <ShieldAlert className="w-4 h-4" aria-hidden="true" />,
        };
      default:
        return {
          accent: 'border-l-4 border-l-blue-600',
          iconBg: 'bg-blue-50 text-blue-700 border-blue-200',
          tagBg: 'bg-blue-50 text-blue-800 border-blue-200',
          tagLabel: 'System',
          icon: <Bell className="w-4 h-4" aria-hidden="true" />,
        };
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface border-b-2 border-borderLight border-t-[3px] border-t-primary h-[78px] flex items-center pl-2 sm:pl-5 pr-3 sm:pr-6 justify-between gap-3 select-none shadow-card flex-shrink-0">
      {/* Left: Large AAROVYA Brand Logo Anchored at Exact Top-Left */}
      <div className="flex items-center gap-2.5 min-w-0 flex-shrink-0">
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className="p-2 rounded-lg text-textSecondary hover:text-textPrimary hover:bg-primary-50 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center flex-shrink-0">
          <BrandLogo
            size="navbar"
            showSubtitle={false}
            linkTo={getDashboardPathForRole(activeRole)}
          />
        </div>
      </div>

      {/* Middle: Search Bar */}
      <div className="hidden md:block relative flex-1 max-w-lg mx-2" ref={searchRef}>
        <label htmlFor="navbar-portal-search" className="sr-only">
          Search portal pages
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="navbar-portal-search"
            type="search"
            value={searchQuery}
            onFocus={() => setShowSearchResults(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            placeholder={tr(`Search ${currentConfig.portalName.toLowerCase()}...`)}
            className="w-full h-10 pl-10 pr-3.5 text-[14px] bg-inputSurface border-[1.5px] border-borderStrong/80 rounded-xl text-textPrimary placeholder:text-textMuted placeholder:text-[13px] focus:bg-white focus:outline-none focus:border-primary focus:ring-4 focus:ring-focusRing transition-all shadow-2xs"
          />
        </div>

        {showSearchResults && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-surface border border-borderLight rounded-xl shadow-elevated p-2 z-50 max-h-64 overflow-y-auto space-y-1">
            {quickSearchItems.length === 0 ? (
              <p className="px-3 py-2 text-xs text-textMuted">{tr('No matching sections found.')}</p>
            ) : (
              quickSearchItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleSearchSelect(item.path)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center justify-between ${
                    location.pathname === item.path
                      ? 'bg-primary-50 text-primary border-primary/40'
                      : 'text-textPrimary border-transparent hover:bg-primary-50/50 hover:border-borderLight'
                  }`}
                >
                  <span>{tr(item.label)}</span>
                  <span className="text-xs font-semibold text-primary">{tr('Open')} →</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right: Language Selector, Role Action, Boxed Notifications, Profile Dropdown */}
      <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
        <LanguageSelector compact={true} className="hidden sm:inline-flex" />

        {activeRole === 'patient' && (
          <Link
            to="/patient/emergency-profile"
            className="hidden xs:inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 text-emergency hover:bg-rose-100 rounded-lg text-[13px] font-semibold border border-rose-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <Shield className="w-4 h-4 text-emergency" aria-hidden="true" />
            <span>{t('emergencyQr')}</span>
          </Link>
        )}

        {activeRole === 'doctor' && (
          <Link
            to="/doctor/schedule"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-primary-50 text-primary hover:bg-primary-100 rounded-lg text-[13px] font-semibold border border-borderLight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>{t('availability')}</span>
          </Link>
        )}

        {activeRole === 'laboratory' && (
          <Link
            to="/laboratory/upload-report"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-primary-50 text-primary hover:bg-primary-100 rounded-lg text-[13px] font-semibold border border-borderLight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <UploadCloud className="w-4 h-4" aria-hidden="true" />
            <span>{t('uploadReport')}</span>
          </Link>
        )}

        {activeRole === 'admin' && (
          <Link
            to="/admin/verifications"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-primary-50 text-primary hover:bg-primary-100 rounded-lg text-[13px] font-semibold border border-borderLight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{t('verifications')}</span>
          </Link>
        )}

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowProfileMenu(false);
            }}
            className={`relative p-2 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              showNotifications
                ? 'bg-primary-50 border-primary text-primary'
                : 'bg-background border-borderLight text-textSecondary hover:text-textPrimary hover:border-borderStrong'
            }`}
            aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
            aria-expanded={showNotifications}
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-danger text-white text-[11px] font-bold flex items-center justify-center leading-none ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="Notifications"
              className="absolute right-0 mt-2.5 w-[340px] sm:w-[400px] bg-surface border-2 border-borderLight rounded-2xl shadow-elevated overflow-hidden z-50"
            >
              {/* Popover Header */}
              <div className="px-4 py-3 bg-primary-50/70 border-b border-borderLight flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center">
                    <Bell className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-[14.5px] font-bold text-textPrimary leading-tight">
                      {tr('Notifications')}
                    </h4>
                  </div>
                  {unreadCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-[12px] bg-primary text-white font-semibold px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      {unreadCount} {tr('new')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-textSecondary hover:text-textPrimary font-semibold"
                    >
                      {tr('Mark all read')}
                    </button>
                  )}
                  <Link
                    to={currentConfig.notificationsPath}
                    onClick={() => setShowNotifications(false)}
                    className="text-primary font-semibold hover:underline"
                  >
                    {tr('View all')}
                  </Link>
                </div>
              </div>

              {/* Boxed Color-Coded Message Cards */}
              <div className="p-3 space-y-2.5 max-h-[380px] overflow-y-auto bg-background/60">
                {notifications.length === 0 ? (
                  <p className="text-sm text-textSecondary py-8 text-center">
                    {tr('No notifications available.')}
                  </p>
                ) : (
                  notifications.slice(0, 5).map((notif) => {
                    const style = getNotifStyle(notif.category);
                    return (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => markAsRead(notif.id)}
                        className={`w-full p-3 rounded-xl border text-left transition-all shadow-2xs ${style.accent} ${
                          !notif.read
                            ? 'bg-white border-borderStrong hover:border-primary'
                            : 'bg-white/85 border-borderLight hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 mt-0.5 ${style.iconBg}`}
                          >
                            {style.icon}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {!notif.read && (
                                  <span className="relative flex h-2 w-2 flex-shrink-0" aria-label="Unread">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                                  </span>
                                )}
                                <span className="text-[14px] font-semibold text-textPrimary truncate">
                                  {notif.title}
                                </span>
                              </div>
                              <span className="text-[12px] font-medium text-textMuted flex-shrink-0">
                                {notif.timestamp}
                              </span>
                            </div>

                            <p className="text-[13px] text-textSecondary line-clamp-2 leading-[1.45]">
                              {notif.message}
                            </p>

                            <div className="flex items-center justify-between pt-1">
                              <span
                                className={`text-[12px] font-semibold px-2 py-0.5 rounded-full border ${style.tagBg}`}
                              >
                                {tr(style.tagLabel)}
                              </span>
                              <span className="text-[12px] font-medium text-textMuted">
                                {tr(notif.read ? 'Read' : 'Click to mark read')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((v) => !v);
              setShowNotifications(false);
            }}
            className={`flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              showProfileMenu
                ? 'bg-primary-50 border-primary'
                : 'bg-background border-borderLight hover:border-borderStrong'
            }`}
            aria-expanded={showProfileMenu}
            aria-haspopup="menu"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover border border-borderLight"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
            )}

            <div className="hidden md:flex flex-col text-left min-w-0">
              <span className="text-[14px] font-semibold text-textPrimary leading-[1.3] truncate max-w-[140px]">
                {displayName}
              </span>
              <span className="text-[12px] text-textSecondary leading-[1.3] truncate max-w-[140px]">
                {tr(currentConfig.roleLabel)}
              </span>
            </div>

            <ChevronDown
              className={`w-4 h-4 text-textSecondary hidden md:block transition-transform duration-150 ${
                showProfileMenu ? 'rotate-180' : 'rotate-0'
              }`}
              aria-hidden="true"
            />
          </button>

          {showProfileMenu && (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 mt-2.5 w-72 bg-surface border-2 border-borderLight rounded-2xl shadow-elevated p-2.5 z-50 space-y-2"
            >
              <div className="p-3 border border-borderLight bg-primary-50/70 rounded-xl flex items-center gap-3">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-2xs flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-semibold text-textPrimary truncate">{displayName}</p>
                  {displayEmail && (
                    <p className="text-[12.5px] text-textSecondary truncate">{displayEmail}</p>
                  )}
                  <span className="inline-flex items-center gap-1.5 mt-1 text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-primary border border-borderLight">
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                    {tr(currentConfig.roleLabel)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <Link
                  role="menuitem"
                  to={currentConfig.profilePath}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-textPrimary border border-transparent hover:border-borderLight hover:bg-primary-50/60 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="w-7 h-7 rounded-lg bg-primary-50 text-primary border border-borderLight flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{tr('My Profile')}</span>
                </Link>

                <Link
                  role="menuitem"
                  to={currentConfig.settingsPath}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-textPrimary border border-transparent hover:border-borderLight hover:bg-sky-50/60 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center flex-shrink-0">
                    <Settings className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{tr('Account Settings')}</span>
                </Link>

                <Link
                  role="menuitem"
                  to={currentConfig.privacyPath}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-textPrimary border border-transparent hover:border-borderLight hover:bg-emerald-50/60 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center flex-shrink-0">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{tr('Privacy & Security')}</span>
                </Link>

                <Link
                  role="menuitem"
                  to={currentConfig.passwordPath}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-textPrimary border border-transparent hover:border-borderLight hover:bg-amber-50/60 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center flex-shrink-0">
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{tr('Change Password')}</span>
                </Link>
              </div>

              <div className="border-t border-borderLight pt-2">
                <button
                  role="menuitem"
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-danger border border-rose-200 bg-rose-50/60 hover:bg-rose-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <span className="w-7 h-7 rounded-lg bg-white text-danger border border-rose-200 flex items-center justify-center flex-shrink-0">
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{t('signOut')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
