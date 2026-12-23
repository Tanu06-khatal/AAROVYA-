import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, NavLink } from 'react-router-dom';
import { X, LayoutDashboard, Microscope, UploadCloud, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { LabStaffSidebar } from './LabStaffSidebar';
import { LabStaffHeader } from './LabStaffHeader';
import { useAuth } from '../../context/AuthContext';

export const LabStaffLayout: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileDrawerOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileDrawerOpen]);

  if (user && user.isProfileComplete === false) {
    return <Navigate to="/profile/setup" replace />;
  }

  return (
    <div
      className="lab-staff-layout lab-portal h-screen h-[100dvh] w-full flex overflow-hidden antialiased"
      data-lab-staff-portal="true"
    >
      <a
        href="#lab-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#426E78] focus:text-white focus:rounded-lg focus:shadow-lg focus:font-semibold focus:text-sm"
      >
        Skip to main content
      </a>

      {/* Desktop Fixed/Full-Height Deep Teal Sidebar */}
      <div className="hidden lg:flex h-full flex-shrink-0 z-30">
        <LabStaffSidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        />
      </div>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Lab Staff navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#142B32]/60 backdrop-blur-[2px] transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-[276px] max-w-[85vw] flex flex-col z-50 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-3.5 right-3 z-20 p-1.5 rounded-lg text-white/90 hover:text-white bg-white/10 hover:bg-[#32606B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="h-full overflow-hidden">
              <LabStaffSidebar
                onCloseMobile={() => setIsMobileDrawerOpen(false)}
                isDrawer={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Right Column: Top Header + Scrollable Content + Subtle Footer */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
        <LabStaffHeader onToggleMobileDrawer={() => setIsMobileDrawerOpen(true)} />

        <main
          id="lab-main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 lg:p-6 xl:p-7 pb-20 lg:pb-8 focus:outline-none"
        >
          <div className="w-full max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (Lab Staff Scoped) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden h-16 bg-white/95 backdrop-blur border-t border-[#C7DADA] flex items-center justify-around px-2 shadow-[0_-4px_16px_rgba(36,76,90,0.08)] select-none"
      >
        <NavLink
          to="/laboratory/dashboard"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-16 py-1.5 rounded-[10px] transition-colors ${
              isActive
                ? 'text-[#244C5A] bg-[#E8F2F2] font-semibold'
                : 'text-[#5C7780] hover:text-[#244C5A]'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5">Home</span>
        </NavLink>

        <NavLink
          to="/laboratory/test-requests"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-16 py-1.5 rounded-[10px] transition-colors ${
              isActive
                ? 'text-[#244C5A] bg-[#E8F2F2] font-semibold'
                : 'text-[#5C7780] hover:text-[#244C5A]'
            }`
          }
        >
          <Microscope className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5">Orders</span>
        </NavLink>

        <NavLink
          to="/laboratory/upload-report"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-16 py-1.5 rounded-[10px] transition-colors ${
              isActive
                ? 'text-[#244C5A] bg-[#E8F2F2] font-semibold'
                : 'text-[#5C7780] hover:text-[#244C5A]'
            }`
          }
        >
          <UploadCloud className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5">Upload</span>
        </NavLink>

        <NavLink
          to="/laboratory/report-verification"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-16 py-1.5 rounded-[10px] transition-colors ${
              isActive
                ? 'text-[#244C5A] bg-[#E8F2F2] font-semibold'
                : 'text-[#5C7780] hover:text-[#244C5A]'
            }`
          }
        >
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5">Verify</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center w-16 py-1.5 rounded-[10px] text-[#5C7780] hover:text-[#244C5A] transition-colors"
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5">More</span>
        </button>
      </nav>
    </div>
  );
};
