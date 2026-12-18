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
      className={`inline-flex items-center gap-1.5 p-1.5 bg-surface border-[1.5px] border-borderLight rounded-xl shadow-xs overflow-x-auto hide-scrollbar max-w-full ${className}`}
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
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${
                isSelected
                  ? 'bg-primary text-white border-primary shadow-xs font-bold'
                  : 'bg-surfaceElevated text-textSecondary border-borderLight/80 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
              }
            `}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${
                  isSelected
                    ? 'bg-white/20 text-white border border-white/25'
                    : 'bg-white text-primary border border-borderLight'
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
