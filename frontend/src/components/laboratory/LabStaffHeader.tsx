import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Bell,
  Menu,
  Search,
  UploadCloud,
  User,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronDown,
  FlaskConical,
  Calendar,
  FileCheck2,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LanguageSelector } from '../common/LanguageSelector';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationItem } from '../../types';
import { getLoginPathForRole } from '../../services/apiClient';

interface LabStaffHeaderProps {
  onToggleMobileDrawer: () => void;
}

const LAB_ROUTE_TITLES: Record<string, string> = {
  '/laboratory/dashboard': 'Dashboard Overview',
  '/laboratory/profile': 'Laboratory Profile',
  '/laboratory/test-requests': 'Diagnostic Orders',
  '/laboratory/pending-tests': 'Pending Tests',
  '/laboratory/in-progress': 'Tests in Progress',
  '/laboratory/upload-report': 'Upload Reports',
  '/laboratory/report-verification': 'Report Verification',
  '/laboratory/report-history': 'Completed Reports',
  '/laboratory/notifications': 'Notifications',
  '/laboratory/verification': 'Verification Status',
  '/laboratory/settings': 'Account Settings',
};

const QUICK_SEARCH_ITEMS = [
  { label: 'Dashboard', path: '/laboratory/dashboard' },
  { label: 'Diagnostic Orders', path: '/laboratory/test-requests' },
  { label: 'Pending Tests', path: '/laboratory/pending-tests' },
  { label: 'Tests in Progress', path: '/laboratory/in-progress' },
  { label: 'Upload Reports', path: '/laboratory/upload-report' },
  { label: 'Report Verification', path: '/laboratory/report-verification' },
  { label: 'Completed Reports', path: '/laboratory/report-history' },
  { label: 'Laboratory Profile', path: '/laboratory/profile' },
  { label: 'Verification Status', path: '/laboratory/verification' },
  { label: 'Notifications', path: '/laboratory/notifications' },
  { label: 'Account Settings', path: '/laboratory/settings' },
];

export const LabStaffHeader: React.FC<LabStaffHeaderProps> = ({ onToggleMobileDrawer }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { tr, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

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

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_SEARCH_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(q) || tr(item.label).toLowerCase().includes(q)
    );
  }, [searchQuery, tr]);

  const currentSectionTitle = LAB_ROUTE_TITLES[location.pathname] || 'Laboratory Portal';
  const displayName = user?.name || user?.facilityName || 'Lab Staff';
  const displayEmail = user?.email || '';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'LS';

  const handleSignOut = () => {
    setShowProfileMenu(false);
    const loginPath = getLoginPathForRole('laboratory');
    logout();
    navigate(loginPath, { replace: true });
  };

  const getNotifIcon = (category: NotificationItem['category']) => {
    switch (category) {
      case 'appointment':
        return <Calendar className="w-4 h-4 text-[#426E78]" aria-hidden="true" />;
      case 'record':
        return <FileCheck2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />;
      case 'access':
        return <UserCheck className="w-4 h-4 text-amber-700" aria-hidden="true" />;
      case 'security':
        return <ShieldAlert className="w-4 h-4 text-rose-600" aria-hidden="true" />;
      default:
        return <Bell className="w-4 h-4 text-[#426E78]" aria-hidden="true" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-[#C7DADA] h-[68px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 flex-shrink-0 shadow-[0_1px_4px_rgba(36,76,90,0.06)]">
      {/* Left: Mobile drawer trigger + active page title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          aria-label="Open navigation menu"
          className="p-2 rounded-[10px] text-[#244C5A] bg-[#F2F7F7] hover:bg-[#E8F2F2] border border-[#C7DADA] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78]"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <span className="hidden sm:inline-flex w-8 h-8 rounded-[8px] bg-[#E8F2F2] text-[#426E78] border border-[#C7DADA] items-center justify-center flex-shrink-0">
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#5C7780] leading-none">
              {tr('Lab Staff')}
            </p>
            <p className="text-[15.5px] font-semibold text-[#142B32] truncate leading-snug mt-0.5">
              {tr(currentSectionTitle)}
            </p>
          </div>
        </div>
      </div>

      {/* Center: Quick Search */}
      <div className="hidden md:block relative flex-1 max-w-md" ref={searchRef}>
        <label htmlFor="lab-portal-search" className="sr-only">
          Search laboratory portal
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5C7780] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="lab-portal-search"
            type="search"
            value={searchQuery}
            onFocus={() => setShowSearchResults(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            placeholder={tr('Search laboratory portal...')}
            className="w-full h-10 pl-10 pr-3.5 text-[14px] bg-[#F6FAFA] border-[1.5px] border-[#C7DADA] rounded-[10px] text-[#142B32] placeholder:text-[#6B858D] placeholder:text-[13px] focus:bg-white focus:border-[#426E78] focus:ring-2 focus:ring-[#426E78]/20 focus:outline-none transition-all"
          />
        </div>

        {showSearchResults && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#C7DADA] rounded-[12px] shadow-lg p-2 z-50 max-h-64 overflow-y-auto space-y-1">
            {filteredSearch.length === 0 ? (
              <p className="px-3 py-2 text-[13px] text-[#5C7780]">
                {tr('No matching sections found.')}
              </p>
            ) : (
              filteredSearch.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearchResults(false);
                    navigate(item.path);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-[8px] text-[13.5px] font-medium flex items-center justify-between transition-colors ${
                    location.pathname === item.path
                      ? 'bg-[#E8F2F2] text-[#244C5A] font-semibold'
                      : 'text-[#142B32] hover:bg-[#F2F7F7]'
                  }`}
                >
                  <span>{tr(item.label)}</span>
                  <span className="text-[12px] font-semibold text-[#426E78]">→</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right: Language, Quick Upload, Notifications, Profile */}
      <div className="flex items-center gap-2.5 flex-shrink-0">
        <LanguageSelector compact={true} className="hidden sm:inline-flex" />

        <Link
          to="/laboratory/upload-report"
          className="hidden sm:inline-flex items-center gap-2 px-3.5 h-10 rounded-[8px] bg-[#426E78] hover:bg-[#32606B] text-white text-[13.5px] font-semibold transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78] focus-visible:ring-offset-1"
        >
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          <span>{t('uploadReport')}</span>
        </Link>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowProfileMenu(false);
            }}
            aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
            aria-expanded={showNotifications}
            className={`relative w-10 h-10 rounded-[10px] border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78] ${
              showNotifications
                ? 'bg-[#E8F2F2] border-[#426E78] text-[#244C5A]'
                : 'bg-[#F6FAFA] border-[#C7DADA] text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
            }`}
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10.5px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="Notifications"
              className="absolute right-0 mt-2 w-[320px] sm:w-[370px] bg-white border border-[#C7DADA] rounded-[12px] shadow-xl overflow-hidden z-50"
            >
              <div className="px-4 py-3 bg-[#E8F2F2] border-b border-[#C7DADA] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-semibold text-[#142B32]">
                    {tr('Notifications')}
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[12px] font-semibold px-2 py-0.5 rounded-full bg-[#426E78] text-white">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[#415D66] hover:text-[#142B32] font-medium"
                    >
                      {tr('Mark all read')}
                    </button>
                  )}
                  <Link
                    to="/laboratory/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-[#426E78] font-semibold hover:underline"
                  >
                    {tr('View all')}
                  </Link>
                </div>
              </div>

              <div className="p-2.5 space-y-1.5 max-h-[340px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-[13.5px] text-[#5C7780] py-8 text-center">
                    {tr('No notifications available.')}
                  </p>
                ) : (
                  notifications.slice(0, 5).map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => markAsRead(notif.id)}
                      className={`w-full p-3 rounded-[10px] border text-left transition-colors flex items-start gap-2.5 ${
                        !notif.read
                          ? 'bg-[#F2F7F7] border-[#B7D2D5] hover:bg-[#E8F2F2]'
                          : 'bg-white border-[#DFECEC] hover:bg-[#F6FAFA]'
                      }`}
                    >
                      <span className="w-8 h-8 rounded-[8px] bg-white border border-[#C7DADA] flex items-center justify-center flex-shrink-0 mt-0.5">
                        {getNotifIcon(notif.category)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#142B32] truncate">
                            {notif.title}
                          </span>
                          <span className="text-[12px] text-[#5C7780] flex-shrink-0">
                            {notif.timestamp}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#415D66] line-clamp-2 mt-0.5">
                          {notif.message}
                        </p>
                      </div>
                    </button>
                  ))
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
            aria-expanded={showProfileMenu}
            aria-haspopup="menu"
            className={`flex items-center gap-2.5 pl-1.5 pr-2.5 h-10 rounded-[10px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78] ${
              showProfileMenu
                ? 'bg-[#E8F2F2] border-[#426E78]'
                : 'bg-[#F6FAFA] border-[#C7DADA] hover:bg-[#E8F2F2]'
            }`}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={displayName}
                className="w-7 h-7 rounded-full object-cover border border-[#C7DADA]"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#244C5A] text-white text-[11.5px] font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
            )}
            <span className="hidden xl:block text-[13.5px] font-semibold text-[#142B32] truncate max-w-[130px]">
              {displayName}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#415D66] hidden sm:block transition-transform duration-150 ${
                showProfileMenu ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {showProfileMenu && (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 mt-2 w-64 bg-white border border-[#C7DADA] rounded-[12px] shadow-xl p-2 z-50 space-y-1.5"
            >
              <div className="p-3 rounded-[10px] bg-[#E8F2F2] border border-[#C7DADA]">
                <p className="text-[14px] font-semibold text-[#142B32] truncate">{displayName}</p>
                {displayEmail && (
                  <p className="text-[12px] text-[#415D66] truncate mt-0.5">{displayEmail}</p>
                )}
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#244C5A] text-white text-[12px] font-medium">
                  {tr('Laboratory Staff')}
                </span>
              </div>

              <Link
                role="menuitem"
                to="/laboratory/profile"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13.5px] font-medium text-[#142B32] hover:bg-[#F2F7F7] transition-colors"
              >
                <User className="w-4 h-4 text-[#426E78]" aria-hidden="true" />
                <span>{tr('Laboratory Profile')}</span>
              </Link>
              <Link
                role="menuitem"
                to="/laboratory/verification"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13.5px] font-medium text-[#142B32] hover:bg-[#F2F7F7] transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#426E78]" aria-hidden="true" />
                <span>{tr('Verification Status')}</span>
              </Link>
              <Link
                role="menuitem"
                to="/laboratory/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13.5px] font-medium text-[#142B32] hover:bg-[#F2F7F7] transition-colors"
              >
                <Settings className="w-4 h-4 text-[#426E78]" aria-hidden="true" />
                <span>{tr('Account Settings')}</span>
              </Link>

              <div className="pt-1.5 border-t border-[#DFECEC]">
                <button
                  role="menuitem"
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13.5px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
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
