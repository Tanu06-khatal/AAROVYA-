import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileDrawer } from './MobileDrawer';
import { useAuth } from '../../context/AuthContext';

export const DashboardLayout: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const isPatientPortal = location.pathname.startsWith('/patient');
  const isDoctorPortal = location.pathname.startsWith('/doctor');
  const isAdminPortal = location.pathname.startsWith('/admin');
  const portalScopeClass = isPatientPortal
    ? 'patient-portal '
    : isDoctorPortal
    ? 'doctor-portal '
    : isAdminPortal
    ? 'admin-portal '
    : '';

  if (user && user.isProfileComplete === false) {
    return <Navigate to="/profile/setup" replace />;
  }

  return (
    <div
      className={`${portalScopeClass}h-screen h-[100dvh] w-full bg-background text-textPrimary flex flex-col antialiased overflow-hidden`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:shadow-elevated focus:font-semibold focus:text-sm"
      >
        Skip to main content
      </a>

      <Navbar
        onToggleMobileDrawer={() => setIsMobileDrawerOpen(true)}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden w-full relative">
        <div className="hidden lg:flex flex-col h-full flex-shrink-0 z-30">
          <Sidebar
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          />
        </div>

        <MobileDrawer
          isOpen={isMobileDrawerOpen}
          onClose={() => setIsMobileDrawerOpen(false)}
        />

        <main
          id="main-content"
          className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 lg:p-6 xl:p-7 pb-20 lg:pb-8 w-full focus:outline-none"
          tabIndex={-1}
        >
          <div className="w-full max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav onOpenMore={() => setIsMobileDrawerOpen(true)} />
    </div>
  );
};
