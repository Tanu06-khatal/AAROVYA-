import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  onFilterClick?: () => void;
  showFilterButton?: boolean;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search records, doctors, tests...',
  onFilterClick,
  showFilterButton = false,
  className = '',
}) => {
  return (
    <div className={`relative flex items-center gap-2 ${className}`} role="search">
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary pointer-events-none" aria-hidden="true" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full min-h-[42px] pl-10 pr-9 py-2 text-[14px] leading-[1.4] bg-surfaceElevated border-[1.5px] border-borderStrong rounded-xl text-textPrimary placeholder:text-textMuted placeholder:text-[13px] focus:!bg-white focus:outline-none focus:ring-4 focus:ring-focusRing focus:border-primary transition-all shadow-2xs"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search query"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-navy p-0.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showFilterButton && (
        <button
          type="button"
          onClick={onFilterClick}
          className="p-2 sm:p-2.5 bg-white border border-borderLight rounded-xl text-textSecondary hover:text-navy hover:bg-slate-50 transition-colors shadow-sm flex items-center justify-center flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title="Filter options"
          aria-label="Open filter options"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

