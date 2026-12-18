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
          className="block text-xs font-bold text-navy uppercase tracking-wider"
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
            w-full text-xs sm:text-sm bg-white border rounded-xl text-navy transition-all duration-150
            pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2
            disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
            ${
              error
                ? 'border-danger focus:border-danger focus:ring-danger/20 text-danger'
                : 'border-borderLight hover:border-slate-300 focus:border-primary focus:ring-primary/20'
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
        <p id={errorId} className="text-xs text-danger flex items-center gap-1 font-medium mt-1">
          <span aria-hidden="true">●</span>
          <span>{error}</span>
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="text-xs text-textSecondary mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
};
