import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs, BreadcrumbItem } from '../common/Breadcrumbs';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backTo?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  backTo,
  action,
  badge,
  breadcrumbs,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <section className="bg-gradient-to-r from-primary-50 via-white to-primary-100/55 rounded-2xl border-[1.5px] border-primary/30 border-l-4 border-l-primary px-5 py-4 shadow-card w-full mb-5">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs items={breadcrumbs} className="mb-2" />
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex items-start gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              className="p-2 -ml-1 rounded-xl text-primary hover:text-white !bg-white hover:!bg-primary border-[1.5px] border-primary/35 transition-colors flex-shrink-0 mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-2xs"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="space-y-1 min-w-0">
            {badge && <div className="flex items-center gap-2 flex-wrap">{badge}</div>}
            <h1 className="type-main-title text-textPrimary tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-sm text-textSecondary leading-[1.5] max-w-3xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action && (
          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">{action}</div>
        )}
      </div>
    </section>
  );
};
