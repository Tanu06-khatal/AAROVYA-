import React from 'react';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

export interface DateTimePickerProps {
  label?: string;
  type?: 'date' | 'time' | 'datetime-local';
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  error?: string;
  helperText?: string;
  isRequired?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  label,
  type = 'date',
  value,
  onChange,
  min,
  max,
  error,
  helperText,
  isRequired = false,
  disabled = false,
  id,
  className = '',
}) => {
  const inputId = id || (label ? `picker-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  const IconComponent = type === 'time' ? Clock : Calendar;

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[14.5px] font-semibold text-textPrimary leading-[1.4]"
        >
          {label}
          {isRequired && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative rounded-xl shadow-xs">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textSecondary" aria-hidden="true">
          <IconComponent className="w-4 h-4" />
        </div>

        <input
          id={inputId}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={min}
          max={max}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`
            w-full min-h-[44px] text-[14.5px] leading-[1.4] bg-inputSurface border-[1.5px] rounded-lg text-textPrimary transition-all duration-150
            pl-10 pr-4 py-2.5 focus:bg-white focus:outline-none focus:ring-4
            disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed
            ${
              error
                ? 'border-danger bg-rose-50/40 focus:border-danger focus:ring-danger/20'
                : 'border-borderStrong/80 hover:border-primary/70 focus:border-primary focus:ring-focusRing'
            }
          `}
        />

        {error && (
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-danger" aria-hidden="true">
            <AlertCircle className="w-4 h-4" />
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-[12.5px] leading-[1.4] text-danger flex items-center gap-1 font-medium mt-1">
          <span aria-hidden="true">●</span>
          <span>{error}</span>
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="text-[12.5px] leading-[1.4] text-textSecondary mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
};
