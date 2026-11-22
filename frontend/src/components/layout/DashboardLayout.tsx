import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileDrawer } from './MobileDrawer';
import { useAuth } from '../../context/AuthContext';

export const DashboardLayout: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const { user } = useAuth();

  // If user profile is not complete, redirect to profile setup
  if (user && user.isProfileComplete === false) {
    return <Navigate to="/profile/setup" replace />;
  }

  return (
    <div className="h-screen h-[100dvh] bg-background flex flex-col antialiased overflow-hidden select-none-not-text">
      {/* 1. Universal Theme-Aware Fixed Header (Stationary at Top, Never Moves) */}
      <Navbar onToggleSidebar={() => setIsMobileDrawerOpen(true)} />

      {/* 2. Middle Body Container (Fills exact viewport space between Header and Footer) */}
      <div className="flex flex-1 min-h-0 overflow-hidden w-full relative">
        {/* Desktop Sidebar: Stationary between Header and Footer, with Independent Scrolling */}
        <div className="hidden lg:flex flex-col h-full flex-shrink-0 z-30">
          <Sidebar />
        </div>

        {/* Mobile / Tablet Responsive Drawer */}
        <MobileDrawer
          isOpen={isMobileDrawerOpen}
          onClose={() => setIsMobileDrawerOpen(false)}
        />

        {/* 3. Main Content Container (Independently Vertically Scrollable) */}
        <main
          id="main-content"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-8 w-full max-w-[1600px] mx-auto focus:outline-none scroll-smooth"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>

      {/* 4. Universal Theme-Aware Fixed Footer (Stationary at Bottom, Never Moves) */}
      <Footer />

      {/* 5. Mobile Sticky Bottom Navigation (Mobile Only) */}
      <MobileBottomNav onOpenMore={() => setIsMobileDrawerOpen(true)} />
    </div>
  );
};
