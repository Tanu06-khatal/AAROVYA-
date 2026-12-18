import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { LanguageProvider } from './context/LanguageContext';
import { AppRoutes } from './routes/AppRoutes';

const ThemeManager: React.FC = () => {
  const { user, role, isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    // Role-specific auth pages apply the selected role theme
    if (path.startsWith('/auth/admin/login')) {
      document.documentElement.setAttribute('data-theme', 'admin');
      return;
    }

    const authLoginMatch = path.match(/^\/auth\/user\/(?:login|register)\/(patient|doctor|laboratory)$/);
    if (authLoginMatch) {
      document.documentElement.setAttribute('data-theme', authLoginMatch[1]);
      return;
    }

    // Public pages keep the default public blue/teal branding
    if (
      path === '/' ||
      path === '/auth' ||
      path === '/auth/user/roles' ||
      path === '/forgot-password' ||
      path === '/reset-password' ||
      path === '/unauthorized' ||
      path.startsWith('/emergency/access')
    ) {
      document.documentElement.removeAttribute('data-theme');
      return;
    }

    if (isAuthenticated && user && role) {
      if (path.startsWith('/patient') && role === 'patient') {
        document.documentElement.setAttribute('data-theme', 'patient');
      } else if (path.startsWith('/doctor') && role === 'doctor') {
        document.documentElement.setAttribute('data-theme', 'doctor');
      } else if (path.startsWith('/laboratory') && role === 'laboratory') {
        document.documentElement.setAttribute('data-theme', 'laboratory');
      } else if (path.startsWith('/admin') && role === 'admin') {
        document.documentElement.setAttribute('data-theme', 'admin');
      } else if (path.startsWith('/profile')) {
        document.documentElement.setAttribute('data-theme', role);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [location.pathname, user, role, isAuthenticated]);

  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <ThemeManager />
            <AppRoutes />
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
