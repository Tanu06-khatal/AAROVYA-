import React from 'react';

export type LabKpiVariant = 'deep' | 'primary' | 'hover' | 'soft' | 'surface' | 'critical';

const VARIANT_STYLES: Record<
  LabKpiVariant,
  {
    container: string;
    title: string;
    value: string;
    subtitle: string;
    iconBox: string;
  }
> = {
  deep: {
    container: 'bg-[#244C5A] text-white border border-[#1C3D49] shadow-sm',
    title: 'text-[#CFE3E6]',
    value: 'text-white',
    subtitle: 'text-[#B8D4D8]',
    iconBox: 'bg-white/15 text-white border border-white/15',
  },
  primary: {
    container: 'bg-[#426E78] text-white border border-[#32606B] shadow-sm',
    title: 'text-[#DCEBED]',
    value: 'text-white',
    subtitle: 'text-[#C6DCE0]',
    iconBox: 'bg-white/15 text-white border border-white/15',
  },
  hover: {
    container: 'bg-[#32606B] text-white border border-[#244C5A] shadow-sm',
    title: 'text-[#D6E7EA]',
    value: 'text-white',
    subtitle: 'text-[#BFD7DB]',
    iconBox: 'bg-white/15 text-white border border-white/15',
  },
  soft: {
    container: 'bg-[#638F95] text-white border border-[#4E7A80] shadow-sm',
    title: 'text-[#EDF5F6]',
    value: 'text-white',
    subtitle: 'text-[#DCECEF]',
    iconBox: 'bg-white/20 text-white border border-white/20',
  },
  surface: {
    container: 'bg-white text-[#142B32] border border-[#C7DADA] shadow-sm',
    title: 'text-[#415D66]',
    value: 'text-[#244C5A]',
    subtitle: 'text-[#5C7780]',
    iconBox: 'bg-[#E8F2F2] text-[#426E78] border border-[#C7DADA]',
  },
  critical: {
    container: 'bg-white text-[#142B32] border border-rose-200 border-l-4 border-l-rose-600 shadow-sm',
    title: 'text-rose-800',
    value: 'text-rose-700',
    subtitle: 'text-rose-600',
    iconBox: 'bg-rose-50 text-rose-600 border border-rose-200',
  },
};

export interface LabKpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  variant?: LabKpiVariant;
  onClick?: () => void;
}

export const LabKpiCard: React.FC<LabKpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  variant = 'surface',
  onClick,
}) => {
  const s = VARIANT_STYLES[variant];
  const baseClass = `relative overflow-hidden text-left rounded-[12px] p-5 flex flex-col justify-between transition-all duration-150 w-full h-full ${s.container}`;

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[13px] font-medium truncate ${s.title}`}>{title}</p>
          <p className={`text-[28px] font-bold leading-tight mt-1.5 tabular-nums ${s.value}`}>
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-[10px] flex items-center justify-center flex-shrink-0 ${s.iconBox}`}
        >
          {icon}
        </div>
      </div>
      {subtitle && (
        <p className={`text-[12.5px] mt-3 font-medium truncate ${s.subtitle}`}>{subtitle}</p>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78] focus-visible:ring-offset-2`}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
};

export interface LabRingGaugeCardProps {
  title: string;
  valueText: string;
  subtitle?: string;
  percentage: number;
  onClick?: () => void;
}

export const LabRingGaugeCard: React.FC<LabRingGaugeCardProps> = ({
  title,
  valueText,
  subtitle,
  percentage,
  onClick,
}) => {
  const clamped = Math.max(
    0,
    Math.min(100, Math.round(Number.isFinite(percentage) ? percentage : 0))
  );
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const baseClass =
    'text-left rounded-[12px] p-5 bg-white border border-[#C7DADA] shadow-sm transition-all duration-150 flex items-center justify-between gap-3 w-full h-full';

  const content = (
    <>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[#415D66] truncate">{title}</p>
        <p className="text-[22px] font-bold mt-1.5 text-[#244C5A] tabular-nums truncate">
          {valueText}
        </p>
        {subtitle && (
          <p className="text-[12.5px] text-[#5C7780] mt-1 truncate">{subtitle}</p>
        )}
      </div>

      <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 54 54" aria-hidden="true">
          <circle cx="27" cy="27" r={radius} fill="none" stroke="#DCEAEA" strokeWidth="5.5" />
          <circle
            cx="27"
            cy="27"
            r={radius}
            fill="none"
            stroke="#426E78"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute text-[12px] font-bold text-[#244C5A] tabular-nums">
          {clamped}%
        </span>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} hover:-translate-y-0.5 hover:border-[#638F95] hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#426E78] focus-visible:ring-offset-2`}
      >
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
};
