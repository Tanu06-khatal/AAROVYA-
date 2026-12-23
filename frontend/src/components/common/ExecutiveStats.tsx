import React from 'react';

export type KpiTone =
  | 'violet'
  | 'amber'
  | 'blue'
  | 'emerald'
  | 'teal'
  | 'orange'
  | 'indigo'
  | 'rose';

const TONE_GRADIENTS: Record<KpiTone, { bg: string; label: string }> = {
  violet: {
    bg: 'from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6]',
    label: 'text-violet-100',
  },
  amber: {
    bg: 'from-[#EA580C] via-[#F97316] to-[#F59E0B]',
    label: 'text-amber-50',
  },
  blue: {
    bg: 'from-[#1D4ED8] via-[#2563EB] to-[#0284C7]',
    label: 'text-blue-100',
  },
  emerald: {
    bg: 'from-[#125C40] via-[#16734F] to-[#10B981]',
    label: 'text-emerald-100',
  },
  teal: {
    bg: 'from-[#0E7490] via-[#0891B2] to-[#14B8A6]',
    label: 'text-cyan-50',
  },
  orange: {
    bg: 'from-[#9A3412] via-[#C2410C] to-[#EA580C]',
    label: 'text-orange-100',
  },
  indigo: {
    bg: 'from-[#3730A3] via-[#4F46E5] to-[#6366F1]',
    label: 'text-indigo-100',
  },
  rose: {
    bg: 'from-[#B91C1C] via-[#DC2626] to-[#F43F5E]',
    label: 'text-rose-100',
  },
};

export interface RingGaugeProps {
  percentage: number;
  strokeColor: string;
  trackColor?: string;
}

export const RingGauge: React.FC<RingGaugeProps> = ({
  percentage,
  strokeColor,
  trackColor = '#E2E8F0',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(Number.isFinite(percentage) ? percentage : 0)));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={radius} fill="none" stroke={trackColor} strokeWidth="5" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-textPrimary tabular-nums">
        {clamped}%
      </span>
    </div>
  );
};

export interface GradientKpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  tone: KpiTone;
  onClick?: () => void;
}

export const GradientKpiCard: React.FC<GradientKpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  tone,
  onClick,
}) => {
  const styles = TONE_GRADIENTS[tone];
  const baseClass = `relative overflow-hidden text-left rounded-2xl p-4 text-white bg-gradient-to-br ${styles.bg} shadow-card transition-all w-full h-full flex flex-col justify-between`;

  const inner = (
    <>
      <div className="pointer-events-none absolute -right-5 -top-5 w-20 h-20 rounded-full bg-white/15" />
      <div className="flex items-start justify-between gap-2 relative z-10">
        <div className="min-w-0">
          <p className={`text-xs font-semibold truncate ${styles.label}`}>{title}</p>
          <p className="text-3xl font-extrabold mt-1 tabular-nums">{value}</p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
      </div>
      {subtitle && (
        <p className={`text-[11.5px] mt-2.5 font-medium relative z-10 truncate ${styles.label}`}>
          {subtitle}
        </p>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} hover:shadow-elevated hover:-translate-y-0.5 cursor-pointer`}
      >
        {inner}
      </button>
    );
  }

  return <div className={baseClass}>{inner}</div>;
};

export interface GaugeKpiCardProps {
  title: string;
  valueText: string;
  subtitle?: string;
  percentage: number;
  strokeColor: string;
  trackColor?: string;
  valueColorClass?: string;
  onClick?: () => void;
}

export const GaugeKpiCard: React.FC<GaugeKpiCardProps> = ({
  title,
  valueText,
  subtitle,
  percentage,
  strokeColor,
  trackColor = '#E2E8F0',
  valueColorClass = 'text-textPrimary',
  onClick,
}) => {
  const baseClass =
    'text-left rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs transition-all flex items-center justify-between gap-3 w-full h-full';

  const inner = (
    <>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-textSecondary truncate">{title}</p>
        <p className={`text-xl font-bold mt-1 tabular-nums truncate ${valueColorClass}`}>
          {valueText}
        </p>
        {subtitle && <p className="text-[11.5px] text-textMuted mt-0.5 truncate">{subtitle}</p>}
      </div>
      <RingGauge percentage={percentage} strokeColor={strokeColor} trackColor={trackColor} />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} hover:border-primary/50 hover:shadow-card cursor-pointer`}
      >
        {inner}
      </button>
    );
  }

  return <div className={baseClass}>{inner}</div>;
};
