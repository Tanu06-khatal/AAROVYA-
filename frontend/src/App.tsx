import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppRoutes } from './routes/AppRoutes';

const ThemeManager: React.FC = () => {
  const { user, role, isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    // Public pages: Keep original public brand identity (remove role data-theme)
    if (
      path === '/' ||
      path === '/login' ||
      path === '/register' ||
      path === '/admin/login' ||
      path === '/unauthorized'
    ) {
      document.documentElement.removeAttribute('data-theme');
      return;
    }

    if (isAuthenticated && user) {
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
      <AuthProvider>
        <NotificationProvider>
          <ThemeManager />
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
