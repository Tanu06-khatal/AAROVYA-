import React, { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isRequired?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      isRequired = false,
      id,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `input-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
    const helperId = helperText ? `${inputId}-helper` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[14.5px] font-semibold text-textPrimary leading-[1.4]"
          >
            {label}
            {isRequired && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative rounded-lg">
          {leftIcon && (
            <div
              className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textMuted"
              aria-hidden="true"
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`
              w-full min-h-[44px] text-[14.5px] leading-[1.4] bg-inputSurface border-[1.5px] rounded-lg text-textPrimary transition-all duration-150 shadow-2xs
              placeholder:text-textMuted placeholder:text-[13px] placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4
              disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed
              ${leftIcon ? 'pl-10' : 'pl-3.5'}
              ${rightIcon || error ? 'pr-10' : 'pr-3.5'}
              py-2.5
              ${
                error
                  ? 'border-danger bg-rose-50/40 focus:border-danger focus:ring-danger/20'
                  : 'border-borderStrong/80 hover:border-primary/70 focus:border-primary focus:ring-focusRing'
              }
              ${className}
            `}
            {...props}
          />

          {error && !rightIcon ? (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-danger" aria-hidden="true">
              <AlertCircle className="w-4 h-4" />
            </div>
          ) : rightIcon ? (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-textSecondary">
              {rightIcon}
            </div>
          ) : null}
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

Input.displayName = 'Input';
