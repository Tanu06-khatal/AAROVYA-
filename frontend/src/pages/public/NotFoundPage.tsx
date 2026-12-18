import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../services/apiClient';

export const NotFoundPage: React.FC = () => {
  const { isAuthenticated, role } = useAuth();
  const portalPath = isAuthenticated && role ? getDashboardPathForRole(role) : '/auth';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-surface rounded-2xl border border-borderLight shadow-elevated p-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-warning mx-auto flex items-center justify-center border border-amber-200">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="type-auth-heading">Page Not Found</h1>
        <p className="type-auth-desc">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link to="/" className="flex-1">
            <Button variant="outline" size="md" fullWidth leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Home
            </Button>
          </Link>
          <Link to={portalPath} className="flex-1">
            <Button variant="primary" size="md" fullWidth leftIcon={<Home className="w-4 h-4" />}>
              {isAuthenticated && role ? 'Dashboard' : 'Sign In'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
