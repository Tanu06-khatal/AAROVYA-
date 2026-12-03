import React, { forwardRef } from 'react';
import { ChevronDown, AlertCircle } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  isRequired?: boolean;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      options,
      isRequired = false,
      placeholder,
      id,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
    const helperId = helperText ? `${selectId}-helper` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-bold text-navy uppercase tracking-wider"
          >
            {label}
            {isRequired && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative rounded-xl shadow-xs">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`
              w-full text-xs sm:text-sm bg-white border rounded-xl text-navy transition-all duration-150
              appearance-none pl-3.5 pr-10 py-2.5 focus:outline-none focus:ring-2
              disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
              ${
                error
                  ? 'border-danger focus:border-danger focus:ring-danger/20 text-danger'
                  : 'border-borderLight hover:border-slate-300 focus:border-primary focus:ring-primary/20'
              }
              ${className}
            `}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-textSecondary" aria-hidden="true">
            {error ? <AlertCircle className="w-4 h-4 text-danger" /> : <ChevronDown className="w-4 h-4" />}
          </div>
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
  }
);

Select.displayName = 'Select';
