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
  HardDrive,
  ExternalLink,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../common/BrandLogo';
import { useAuth } from '../../../context/AuthContext';
import { useNotifications } from '../../../context/NotificationContext';

interface AdminHeaderProps {
  onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close popovers on outside click or Escape key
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

  return (
    <header className="h-[68px] sm:h-[76px] lg:h-[88px] xl:h-[92px] flex-shrink-0 z-40 bg-white/95 backdrop-blur-md border-b border-borderLight flex items-center px-4 sm:px-6 lg:px-8 justify-between select-none shadow-xs w-full transition-colors">
      {/* Left: Mobile hamburger, Official AAROVYA Brand Logo & Platform Identification */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 rounded-xl text-textSecondary hover:text-navy hover:bg-slate-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Official Approved AAROVYA Logo */}
        <BrandLogo size="navbar" showSubtitle={false} linkTo="/admin/dashboard" />
      </div>

      {/* Right Actions: Alerts, Administrator Profile */}
      <div className="flex items-center gap-2 sm:gap-3">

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
                  <h4 className="text-sm font-bold text-navy">Administrative Alerts</h4>
                  {unreadCount > 0 && (
                    <span className="text-[12px] bg-primary text-white font-semibold px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <Link
                  to="/admin/audit-logs"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  View Full Audit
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
                      <span className="text-[12px] text-textSecondary">{notif.timestamp}</span>
                    </div>
                    <p className="text-textSecondary mt-1 line-clamp-2">{notif.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Administrator Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-expanded={showProfileMenu}
          >
            <div className="relative">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'}
                alt={user?.name || 'Administrator'}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-blue-600 rounded-full border-2 border-white flex items-center justify-center text-[7px] text-white font-bold">
                ✓
              </span>
            </div>

            <div className="hidden md:flex flex-col text-left">
              <span className="text-[13px] font-semibold text-navy leading-tight truncate max-w-[140px]">
                {user?.name || 'Dr. Rajesh Varma'}
              </span>
              <span className="text-[12px] text-textSecondary capitalize truncate max-w-[140px]">
                Super Administrator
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
                <p className="text-[13.5px] font-semibold text-navy">{user?.name || 'Dr. Rajesh Varma'}</p>
                <p className="text-[12px] text-textSecondary truncate">{user?.email || 'admin@aarovya.gov.in'}</p>
                <span className="inline-block mt-1.5 text-[12px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                  Clearance Level 5 · Super Admin
                </span>
              </div>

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

              <div className="border-t border-borderLight my-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    navigate('/auth/admin/login');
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
