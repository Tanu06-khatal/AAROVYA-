import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Microscope,
  Clock,
  TestTube,
  UploadCloud,
  CheckCircle2,
  History,
  Bell,
  ShieldCheck,
  Settings,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { BrandLogo } from '../common/BrandLogo';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

export interface LabStaffSidebarProps {
  onCloseMobile?: () => void;
  isDrawer?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const LabStaffSidebar: React.FC<LabStaffSidebarProps> = ({
  onCloseMobile,
  isDrawer = false,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { tr } = useLanguage();
  const location = useLocation();

  const collapsed = isCollapsed && !isDrawer;

  const sections: NavSection[] = [
    {
      id: 'lab-ops',
      title: 'Laboratory Operations',
      items: [
        {
          name: 'Dashboard',
          path: '/laboratory/dashboard',
          icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
          end: true,
        },
        {
          name: 'Diagnostic Orders',
          path: '/laboratory/test-requests',
          icon: <Microscope className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Pending Tests',
          path: '/laboratory/pending-tests',
          icon: <Clock className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Tests in Progress',
          path: '/laboratory/in-progress',
          icon: <TestTube className="w-[18px] h-[18px]" />,
        },
      ],
    },
    {
      id: 'lab-reports',
      title: 'Reports & Verification',
      items: [
        {
          name: 'Upload Reports',
          path: '/laboratory/upload-report',
          icon: <UploadCloud className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Report Verification',
          path: '/laboratory/report-verification',
          icon: <CheckCircle2 className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Completed Reports',
          path: '/laboratory/report-history',
          icon: <History className="w-[18px] h-[18px]" />,
        },
      ],
    },
    {
      id: 'lab-compliance',
      title: 'Facility & Account',
      items: [
        {
          name: 'Laboratory Profile',
          path: '/laboratory/profile',
          icon: <Building2 className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Verification Status',
          path: '/laboratory/verification',
          icon: <ShieldCheck className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Notifications',
          path: '/laboratory/notifications',
          icon: <Bell className="w-[18px] h-[18px]" />,
        },
        {
          name: 'Account Settings',
          path: '/laboratory/settings',
          icon: <Settings className="w-[18px] h-[18px]" />,
        },
      ],
    },
  ];

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    'lab-ops': true,
    'lab-reports': true,
    'lab-compliance': true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      aria-label="Lab Staff navigation"
      className={`lab-staff-sidebar ${
        collapsed ? 'w-[76px]' : 'w-[256px]'
      } flex flex-col h-full select-none transition-all duration-200 flex-shrink-0`}
    >
      {/* Sidebar Header: Matches Patient & Doctor structural layout in Lab teal palette */}
      <div
        className={`h-12 py-2 border-b border-[#32606B] flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        {isDrawer ? (
          <BrandLogo
            size="sm"
            surface="dark"
            showSubtitle={false}
            linkTo="/laboratory/dashboard"
          />
        ) : collapsed ? (
          onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#32606B] flex items-center justify-center text-white border border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Expand sidebar"
              title="Expand Lab Staff Portal sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            </button>
          )
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 w-full">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#32606B] text-white border border-white/25 transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Collapse sidebar"
                title="Collapse navigation sidebar"
              >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <p className="text-[14.5px] font-bold text-white tracking-tight truncate flex-1">
              {tr('Lab Staff Portal')}
            </p>
            <span className="relative flex h-2.5 w-2.5 flex-shrink-0" title="Active Session">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </div>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2 focus:outline-none">
        {sections.map((section) => {
          const isOpen = collapsed ? true : Boolean(openSections[section.id]);
          const hasActiveChild = section.items.some((item) => location.pathname === item.path);

          return (
            <div
              key={section.id}
              className={
                !collapsed
                  ? 'rounded-xl bg-white/[0.07] px-1.5 pt-1 pb-1.5 space-y-0.5'
                  : 'space-y-1'
              }
            >
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    hasActiveChild
                      ? 'text-white bg-white/10'
                      : 'text-[#CFE3E6] hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-[12px] font-bold uppercase tracking-[0.06em]">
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
                      end={item.end}
                      onClick={() => onCloseMobile && onCloseMobile()}
                      title={collapsed ? tr(item.name) : undefined}
                      aria-label={tr(item.name)}
                      className={({ isActive }) =>
                        `lab-staff-sidebar-link group relative flex items-center ${
                          collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                        } min-h-[36px] py-1.5 text-[14px] leading-[1.35] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                          isActive
                            ? 'lab-staff-sidebar-link-active'
                            : 'font-medium'
                        }`
                      }
                    >
                      <span className="flex-shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      {!collapsed && <span className="leading-snug truncate">{tr(item.name)}</span>}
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
