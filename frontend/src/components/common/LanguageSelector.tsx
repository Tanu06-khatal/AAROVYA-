import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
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
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentOption = LANGUAGE_OPTIONS.find((opt) => opt.id === language) ?? LANGUAGE_OPTIONS[0];

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Select language (current: ${currentOption.label})`}
        title={currentOption.label}
        className={`inline-flex items-center justify-center rounded-xl border-[1.5px] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          compact ? 'w-9 h-9' : 'w-10 h-10'
        } ${
          open
            ? 'border-primary bg-primary/10 text-primary shadow-xs'
            : 'border-borderStrong/70 bg-inputSurface text-primary hover:border-primary hover:bg-surface shadow-2xs'
        }`}
      >
        <Globe className={compact ? 'w-[18px] h-[18px]' : 'w-5 h-5'} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Select application language"
          className="absolute right-0 top-full mt-2 w-44 rounded-xl bg-surface border border-borderStrong/60 shadow-elevated p-1.5 z-50"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setLanguage(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-textPrimary hover:bg-inputSurface'
                }`}
              >
                <span>{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
