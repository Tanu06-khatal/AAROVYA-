import React from 'react';
import { CheckCircle2, Clock, XCircle, ShieldCheck, AlertTriangle } from 'lucide-react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'verified' | 'provider_verified' | 'pending' | 'rejected' | 'info' | 'neutral' | 'success' | 'warning';
  size?: 'sm' | 'md';
  icon?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  icon = true,
  className = '',
}) => {
  const styles = {
    verified: 'bg-emerald-50 text-emerald-800 border-emerald-200/90 font-semibold',
    provider_verified: 'bg-blue-50 text-blue-900 border-blue-300 font-bold',
    pending: 'bg-amber-50 text-amber-800 border-amber-200/90 font-semibold',
    rejected: 'bg-rose-50 text-rose-800 border-rose-200/90 font-semibold',
    info: 'bg-sky-50 text-sky-800 border-sky-200/90 font-semibold',
    neutral: 'bg-slate-100 text-textPrimary border-slate-200/90 font-medium',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200/90 font-semibold',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/90 font-semibold',
  };

  const icons = {
    verified: <CheckCircle2 className="w-3 h-3 text-emerald-600 flex-shrink-0" aria-hidden="true" />,
    provider_verified: <ShieldCheck className="w-3.5 h-3.5 text-primary flex-shrink-0" aria-hidden="true" />,
    pending: <Clock className="w-3 h-3 text-amber-600 flex-shrink-0" aria-hidden="true" />,
    rejected: <XCircle className="w-3 h-3 text-rose-600 flex-shrink-0" aria-hidden="true" />,
    info: <CheckCircle2 className="w-3 h-3 text-sky-600 flex-shrink-0" aria-hidden="true" />,
    neutral: null,
    success: <CheckCircle2 className="w-3 h-3 text-emerald-600 flex-shrink-0" aria-hidden="true" />,
    warning: <AlertTriangle className="w-3 h-3 text-amber-600 flex-shrink-0" aria-hidden="true" />,
  };

  const sizes = {
    sm: 'text-[12px] px-2.5 py-0.5 gap-1 leading-[1.3]',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${styles[variant]} ${sizes[size]} ${className}`}
    >
      {icon && icons[variant]}
      <span>{children}</span>
    </span>
  );
};
