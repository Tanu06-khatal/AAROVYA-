import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { getStoredToken, isTokenExpired } from '../services/apiClient';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminOnlyRoute = Boolean(
    allowedRoles && allowedRoles.includes('admin') && allowedRoles.length === 1
  );

  // Prevent stale protected pages from being restored from bfcache after logout
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      const loggedOut = sessionStorage.getItem('aarovya_logged_out') === 'true';
      const token = getStoredToken();
      if (event.persisted && (loggedOut || !isAuthenticated || (token && isTokenExpired(token)))) {
        logout();
        navigate(isAdminOnlyRoute ? '/auth/admin/login' : '/auth', { replace: true });
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [isAuthenticated, isAdminOnlyRoute, logout, navigate]);

  const token = getStoredToken();
  if (token && isTokenExpired(token)) {
    logout();
    return (
      <Navigate
        to={isAdminOnlyRoute ? '/auth/admin/login' : '/auth'}
        state={{ from: location.pathname, expired: true }}
        replace
      />
    );
  }

  // 1. Unauthenticated users cannot access protected pages
  if (!isAuthenticated || !user || !role) {
    return (
      <Navigate
        to={isAdminOnlyRoute ? '/auth/admin/login' : '/auth'}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // 2. Incomplete user profile must complete profile setup first
  if (user.isProfileComplete === false && location.pathname !== '/profile/setup') {
    return <Navigate to="/profile/setup" replace />;
  }

  // 3. Role-Based Access Control: verify user's authenticated role matches allowedRoles
  if (allowedRoles && (!allowedRoles.includes(role) || !allowedRoles.includes(user.role))) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};
