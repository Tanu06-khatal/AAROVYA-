import React from 'react';
import { Sparkles, CheckCircle2, ExternalLink } from 'lucide-react';

export interface AICitationChipProps {
  sourceName: string;
  confidence?: number; // 0 to 100
  date?: string;
  onClick?: () => void;
  className?: string;
}

export const AICitationChip: React.FC<AICitationChipProps> = ({
  sourceName,
  confidence = 98,
  date,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
        bg-white border border-primary/30 text-navy shadow-xs
        hover:border-primary hover:bg-primary-50/40 transition-all select-none
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${className}
      `}
      title={`AI Verified Source (${confidence}% confidence)`}
    >
      <Sparkles className="w-3 h-3 text-primary flex-shrink-0" aria-hidden="true" />
      <span className="font-bold text-primary truncate max-w-[140px] sm:max-w-[200px]">{sourceName}</span>
      {date && <span className="text-[10px] text-textSecondary">({date})</span>}
      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded">
        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
        <span>{confidence}%</span>
      </span>
      {onClick && <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />}
    </button>
  );
};
