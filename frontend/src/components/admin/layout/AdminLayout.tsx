import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';
import { AdminFooter } from './AdminFooter';
import { useAuth } from '../../../context/AuthContext';
import { X } from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const { user } = useAuth();

  // If user profile is not complete, redirect to profile setup
  if (user && user.isProfileComplete === false) {
    return <Navigate to="/profile/setup" replace />;
  }

  return (
    <div className="h-screen h-[100dvh] bg-background flex flex-col antialiased overflow-hidden select-none-not-text">
      {/* 1. Fixed Header (Stationary at Top, Never Scrolls) */}
      <AdminHeader onToggleSidebar={() => setIsMobileDrawerOpen(true)} />

      {/* 2. Middle Body Container (Fills exact viewport space between Header and Footer) */}
      <div className="flex flex-1 min-h-0 overflow-hidden w-full relative">
        {/* Desktop Sidebar: Stationary between Header and Footer, with Independent Scrolling */}
        <div className="hidden lg:flex flex-col h-full flex-shrink-0 z-30">
          <AdminSidebar />
        </div>

        {/* Mobile / Tablet Responsive Drawer */}
        {isMobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-navy/60 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-slate-900 flex flex-col z-50 shadow-2xl animate-in slide-in-from-left duration-200">
              <div className="absolute top-4 right-3 z-10">
                <button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="h-full overflow-hidden">
                <AdminSidebar
                  onCloseMobile={() => setIsMobileDrawerOpen(false)}
                  isDrawer={true}
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. Main Content Container (Independently Vertically Scrollable) */}
        <main
          id="admin-main-content"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8 py-6 pb-8 w-full max-w-[1600px] mx-auto focus:outline-none scroll-smooth"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>

      {/* 4. Fixed Footer (Stationary at Bottom, Never Scrolls) */}
      <AdminFooter />
    </div>
  );
};
