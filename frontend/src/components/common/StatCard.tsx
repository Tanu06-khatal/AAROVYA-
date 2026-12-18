import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  trend,
  onClick,
  variant = 'default',
}) => {
  const iconBgVariants = {
    default: 'bg-sky-50 text-sky-700 border border-sky-200',
    primary: 'bg-primary-50 text-primary border border-primary/25',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
  };

  const accentBorderVariants = {
    default: 'border-border border-l-4 border-l-sky-500',
    primary: 'border-border border-l-4 border-l-primary',
    success: 'border-border border-l-4 border-l-emerald-600',
    warning: 'border-border border-l-4 border-l-amber-500',
    danger: 'border-border border-l-4 border-l-rose-600',
  };

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left p-4 sm:p-5 rounded-2xl bg-surface border-[1.5px] shadow-xs transition-all duration-150 ${accentBorderVariants[variant]} ${
        onClick
          ? 'cursor-pointer hover:shadow-card hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs sm:text-[13px] font-semibold leading-[1.4] text-textSecondary">
          {title}
        </span>
        {icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBgVariants[variant]}`} aria-hidden="true">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-[28px] sm:text-[30px] font-extrabold text-textPrimary leading-[1.15] tracking-tight tabular-nums">
          {value}
        </span>
        {trend && (
          <span
            className={`text-xs font-semibold ${
              trend.isPositive ? 'text-success' : 'text-danger'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-1 text-xs leading-[1.4] text-textMuted">{subtitle}</p>}
    </Tag>
  );
};
