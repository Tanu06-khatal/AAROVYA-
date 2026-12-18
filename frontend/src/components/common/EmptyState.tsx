import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`p-8 sm:p-12 text-center rounded-2xl border-2 border-dashed border-borderLight bg-white/60 flex flex-col items-center justify-center ${className}`}>
      <div className="p-3.5 rounded-2xl bg-primary-50 text-textSecondary mb-4">
        {icon || <FolderOpen className="w-8 h-8 text-textSecondary/70" />}
      </div>
      <h3 className="text-base sm:text-lg font-bold text-navy">{title}</h3>
      {description && <p className="mt-1 text-xs sm:text-sm text-textSecondary max-w-sm">{description}</p>}
      {action && (
        <div className="mt-5">
          {action}
        </div>
      )}
    </div>
  );
};
