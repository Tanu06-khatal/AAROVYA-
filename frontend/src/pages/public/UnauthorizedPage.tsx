import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../services/apiClient';

export const UnauthorizedPage: React.FC = () => {
  const { isAuthenticated, role } = useAuth();
  const homePath = isAuthenticated && role ? getDashboardPathForRole(role) : '/';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-surface rounded-2xl border border-borderLight shadow-elevated p-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-danger mx-auto flex items-center justify-center border border-rose-200">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="type-auth-heading">Access Denied</h1>
        <p className="type-auth-desc">
          Your current account does not have permission to view this portal or page.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link to="/auth" className="flex-1">
            <Button variant="primary" size="md" fullWidth leftIcon={<LogIn className="w-4 h-4" />}>
              Sign In
            </Button>
          </Link>
          <Link to={homePath} className="flex-1">
            <Button variant="outline" size="md" fullWidth leftIcon={<ArrowLeft className="w-4 h-4" />}>
              {isAuthenticated && role ? 'Return to Portal' : 'Back to Home'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
