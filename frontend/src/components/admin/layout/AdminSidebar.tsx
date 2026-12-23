import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Shield,
  ShieldCheck,
  UserCheck,
  Activity,
  Lock,
  Bot,
  LineChart,
  FileSpreadsheet,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from '../../common/BrandLogo';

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

export const AdminSidebar: React.FC<{ onCloseMobile?: () => void; isDrawer?: boolean }> = ({
  onCloseMobile,
  isDrawer = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  // 6 Logical Enterprise Accordion Groups
  const adminSections: NavSection[] = [
    {
      id: 'admin-overview',
      title: '1. SYSTEM OVERVIEW',
      items: [
        { name: 'Admin Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-governance',
      title: '2. NATIONAL HEALTH GRID GOVERNANCE',
      items: [
        { name: 'Regional Grid Nodes', path: '/admin/dashboard#regional-grid', icon: <Building2 className="w-4 h-4" /> },
        { name: 'Institutional Onboarding', path: '/admin/verifications', icon: <Shield className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-users',
      title: '3. USER & PROVIDER MANAGEMENT',
      items: [
        { name: 'User & Clinician Verifications', path: '/admin/verifications', icon: <ShieldCheck className="w-4 h-4" />, badge: '32' },
        { name: 'Practitioner Licensing & KYC', path: '/admin/verifications', icon: <UserCheck className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-security',
      title: '4. SECURITY & COMPLIANCE',
      items: [
        { name: 'System Audit Logs', path: '/admin/audit-logs', icon: <Activity className="w-4 h-4" /> },
        { name: 'System Health & Telemetry', path: '/admin/dashboard#system-health', icon: <Lock className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-analytics',
      title: '5. ANALYTICS & INTELLIGENCE',
      items: [
        { name: 'AAROVYA AI Autonomous Engine', path: '/admin/dashboard#ai-intelligence', icon: <Bot className="w-4 h-4 text-blue-400" /> },
        { name: 'Graphical Analytics Grid', path: '/admin/dashboard#analytics-grid', icon: <LineChart className="w-4 h-4" /> },
      ],
    },
    {
      id: 'admin-reports-configuration',
      title: '6. REPORTS & CONFIGURATION',
      items: [
        { name: 'Governance Report Archive', path: '/admin/dashboard#report-archive', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { name: 'System Settings', path: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  // Expanded state for accordion groups
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    adminSections.forEach((sec) => {
      initial[sec.id] = true;
    });
    return initial;
  });

  // Automatically expand group containing active route
  useEffect(() => {
    adminSections.forEach((section) => {
      const isMatch = section.items.some((item) => {
        const itemBasePath = item.path.split('#')[0];
        return location.pathname === itemBasePath;
      });
      if (isMatch) {
        setOpenSections((prev) => ({ ...prev, [section.id]: true }));
      }
    });
  }, [location.pathname]);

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

  return (
    <aside className="w-64 bg-sidebar text-sidebar-text flex flex-col h-full border-r border-sidebar-border select-none transition-colors duration-200 flex-shrink-0">
      {/* Header if displayed inside a drawer */}
      {isDrawer && (
        <div className="px-5 py-4 border-b border-sidebar-border flex items-center justify-between flex-shrink-0">
          <BrandLogo size="sm" showSubtitle={false} linkTo="/admin/dashboard" />
        </div>
      )}

      {/* Accordion Navigation Groups - Independent Vertical Scrolling */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-3.5 focus:outline-none">
        {adminSections.map((section) => {
          const isOpen = !!openSections[section.id];
          const hasActiveChild = section.items.some((item) => {
            const itemBase = item.path.split('#')[0];
            return location.pathname === itemBase;
          });

          return (
            <div key={section.id} className="space-y-1">
              {/* Accordion Group Header with Single Rotating Chevron */}
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left transition-colors group focus:outline-none focus:ring-1 focus:ring-white/20 ${
                  hasActiveChild ? 'text-white font-bold bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
              >
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] group-hover:text-white transition-colors truncate">
                  {section.title}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 group-hover:text-white transition-transform duration-200 flex-shrink-0 ${
                    isOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {/* Collapsible Submenu Items - Prominent Typography (14-15px font-semibold) */}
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
                          return `flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-xl transition-all ${
                            active
                              ? 'bg-primary text-white shadow-sm font-bold'
                              : 'text-slate-300 hover:text-white hover:bg-sidebar-hover'
                          }`;
                        }}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="flex-shrink-0">{item.icon}</span>
                          <span className="truncate">{item.name}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[12px] px-2 py-0.5 rounded-full font-semibold ${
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

      {/* Persistent Sidebar Footer */}
      <div className="p-3.5 border-t border-sidebar-border bg-black/15 text-[12px] text-slate-400 flex items-center justify-between flex-shrink-0">
        <div>
          <p className="font-semibold text-slate-200 text-[12.5px]">AAROVYA Health Grid</p>
          <p className="text-[12px] text-slate-400">Health Governance Platform</p>
        </div>
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="System Status: Nominal" />
      </div>
    </aside>
  );
};
