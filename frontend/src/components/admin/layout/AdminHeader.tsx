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
    <header className="h-16 flex-shrink-0 z-40 bg-white/95 backdrop-blur-md border-b border-borderLight flex items-center px-4 sm:px-6 lg:px-8 justify-between select-none shadow-xs w-full transition-colors">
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
        <BrandLogo size="sm" showSubtitle={false} linkTo="/admin/dashboard" />

        {/* National Health Grid Admin Identity */}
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
      </div>

      {/* Right Actions: Operational Status, Alerts, Administrator Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Grid Status Telemetry Pill */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Grid Status: <strong className="text-emerald-700 font-bold">Operational</strong></span>
          <span className="text-[10px] text-slate-400 font-mono border-l border-slate-200 pl-2">99.98% SLA</span>
        </div>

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
                    <span className="text-[10px] bg-primary text-white font-bold px-1.5 py-0.5 rounded-full">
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
                      <span className="text-[10px] text-textSecondary">{notif.timestamp}</span>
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
              <span className="text-xs font-bold text-navy leading-tight truncate max-w-[130px]">
                {user?.name || 'Dr. Rajesh Varma'}
              </span>
              <span className="text-[10px] text-textSecondary capitalize truncate max-w-[130px]">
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
                <p className="text-xs font-bold text-navy">{user?.name || 'Dr. Rajesh Varma'}</p>
                <p className="text-[11px] text-textSecondary truncate">{user?.email || 'admin@aarovya.gov.in'}</p>
                <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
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
