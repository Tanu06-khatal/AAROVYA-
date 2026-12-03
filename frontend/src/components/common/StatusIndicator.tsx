import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldCheck, Info } from 'lucide-react';

export type StatusType = 'active' | 'completed' | 'pending' | 'rejected' | 'warning' | 'info' | 'verified';

export interface StatusIndicatorProps {
  status: StatusType;
  label?: string;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = 'md',
  showDot = false,
  className = '',
}) => {
  const statusConfig: Record<
    StatusType,
    { text: string; bg: string; textCol: string; border: string; icon: React.ReactNode; dotCol: string }
  > = {
    active: {
      text: 'Active',
      bg: 'bg-emerald-50',
      textCol: 'text-emerald-800',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />,
      dotCol: 'bg-emerald-500',
    },
    completed: {
      text: 'Completed',
      bg: 'bg-emerald-50',
      textCol: 'text-emerald-800',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />,
      dotCol: 'bg-emerald-500',
    },
    verified: {
      text: 'Verified',
      bg: 'bg-blue-50',
      textCol: 'text-blue-800',
      border: 'border-blue-200',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />,
      dotCol: 'bg-blue-500',
    },
    pending: {
      text: 'Pending',
      bg: 'bg-amber-50',
      textCol: 'text-amber-800',
      border: 'border-amber-200',
      icon: <Clock className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />,
      dotCol: 'bg-amber-500',
    },
    warning: {
      text: 'Warning',
      bg: 'bg-amber-50',
      textCol: 'text-amber-800',
      border: 'border-amber-200',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />,
      dotCol: 'bg-amber-500',
    },
    rejected: {
      text: 'Rejected',
      bg: 'bg-rose-50',
      textCol: 'text-rose-800',
      border: 'border-rose-200',
      icon: <XCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />,
      dotCol: 'bg-rose-500',
    },
    info: {
      text: 'Information',
      bg: 'bg-sky-50',
      textCol: 'text-sky-800',
      border: 'border-sky-200',
      icon: <Info className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />,
      dotCol: 'bg-sky-500',
    },
  };

  const config = statusConfig[status] || statusConfig.info;
  const displayText = label || config.text;

  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-bold rounded-full border ${config.bg} ${config.textCol} ${config.border} ${sizeClasses} ${className}`}
      aria-label={`Status: ${displayText}`}
    >
      {showDot ? (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotCol}`} aria-hidden="true" />
      ) : (
        <span aria-hidden="true">{config.icon}</span>
      )}
      <span>{displayText}</span>
    </span>
  );
};
