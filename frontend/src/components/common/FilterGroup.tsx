import React from 'react';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface FilterGroupProps {
  options: FilterOption[];
  selectedId: string;
  onChange: (id: string) => void;
  label?: string;
  className?: string;
}

export const FilterGroup: React.FC<FilterGroupProps> = ({
  options,
  selectedId,
  onChange,
  label = 'Filter options',
  className = '',
}) => {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center p-1 bg-slate-100 rounded-xl overflow-x-auto hide-scrollbar max-w-full ${className}`}
    >
      {options.map((opt) => {
        const isSelected = selectedId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(opt.id)}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${
                isSelected
                  ? 'bg-white text-navy shadow-xs font-bold'
                  : 'text-textSecondary hover:text-navy hover:bg-white/50'
              }
            `}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isSelected ? 'bg-primary-50 text-primary' : 'bg-slate-200/80 text-textSecondary'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
