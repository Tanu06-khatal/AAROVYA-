import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage, AppLanguage } from '../../context/LanguageContext';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

const LANGUAGE_OPTIONS: { id: AppLanguage; short: string; label: string }[] = [
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'hi', short: 'हिन्दी', label: 'हिन्दी (Hindi)' },
  { id: 'mr', short: 'मराठी', label: 'मराठी (Marathi)' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  compact = false,
  className = '',
}) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Select application language"
      className={`inline-flex items-center p-1 rounded-xl border-[1.5px] border-borderStrong/70 bg-inputSurface shadow-2xs gap-0.5 ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-primary ml-1.5 mr-1 flex-shrink-0" aria-hidden="true" />
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLanguage(opt.id)}
            aria-pressed={active}
            title={opt.label}
            className={`rounded-lg font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap ${
              compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs'
            } ${
              active
                ? 'bg-primary text-white shadow-xs'
                : 'text-textSecondary hover:text-textPrimary hover:bg-surface'
            }`}
          >
            {opt.short}
          </button>
        );
      })}
    </div>
  );
};
