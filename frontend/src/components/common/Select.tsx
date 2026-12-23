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
    const selectId = id || (label ? `select-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
    const helperId = helperText ? `${selectId}-helper` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-[14.5px] font-semibold text-textPrimary leading-[1.4]"
          >
            {label}
            {isRequired && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative rounded-lg">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`
              w-full min-h-[44px] text-[14.5px] leading-[1.4] bg-inputSurface border-[1.5px] rounded-lg text-textPrimary transition-all duration-150 shadow-2xs
              appearance-none pl-3.5 pr-10 py-2.5 focus:bg-white focus:outline-none focus:ring-4
              disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed
              ${
                error
                  ? 'border-danger bg-rose-50/40 focus:border-danger focus:ring-danger/20'
                  : 'border-borderStrong/80 hover:border-primary/70 focus:border-primary focus:ring-focusRing'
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
          <p id={errorId} role="alert" className="text-[12.5px] leading-[1.4] text-danger flex items-center gap-1.5 font-medium mt-1">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {!error && helperText && (
          <p id={helperId} className="text-[12.5px] text-textSecondary leading-[1.4] mt-1">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
