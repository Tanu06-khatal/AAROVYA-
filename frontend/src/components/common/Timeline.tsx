import React from 'react';
import { Calendar, FileText, Activity, ShieldCheck } from 'lucide-react';

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  provider: string;
  doctor?: string;
  summary: string;
  type?: 'blood_test' | 'consultation' | 'prescription' | 'xray' | 'vaccination' | 'discharge' | 'general';
}

export interface TimelineProps {
  entries: TimelineEntry[];
  onEntryClick?: (entry: TimelineEntry) => void;
  className?: string;
}

export const Timeline: React.FC<TimelineProps> = ({
  entries,
  onEntryClick,
  className = '',
}) => {
  return (
    <div className={`relative pl-6 sm:pl-8 border-l-2 border-borderLight space-y-6 ${className}`}>
      {entries.map((entry, index) => {
        return (
          <div key={entry.id} className="relative group">
            {/* Timeline node dot */}
            <div
              aria-hidden="true"
              className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-primary ring-4 ring-primary-50 transition-transform duration-150 group-hover:scale-125"
            />

            {/* Content card */}
            <div
              onClick={() => onEntryClick?.(entry)}
              className={`bg-white rounded-2xl border border-borderLight p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all ${
                onEntryClick ? 'cursor-pointer' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                <span className="text-[11px] font-bold text-primary bg-primary-50 px-2 py-0.5 rounded-md self-start border border-borderLight">
                  {entry.date}
                </span>
                <span className="text-xs text-textSecondary font-medium">{entry.provider}</span>
              </div>

              <h4 className="font-extrabold text-navy text-sm sm:text-base leading-snug">{entry.title}</h4>

              {entry.doctor && (
                <p className="text-xs text-textSecondary mt-0.5 font-medium">Attending: {entry.doctor}</p>
              )}

              <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                {entry.summary}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
