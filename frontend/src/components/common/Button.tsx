import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary active:scale-[0.99] disabled:opacity-55 disabled:pointer-events-none disabled:active:scale-100 select-none cursor-pointer';

  const variants = {
    primary: 'bg-primary hover:bg-primary-hover text-white font-semibold shadow-xs',
    secondary: 'bg-primary-50 text-primary hover:bg-primary-100 border border-borderLight font-semibold',
    outline: 'bg-white border border-slate-300 text-textPrimary hover:bg-slate-50 hover:border-slate-400 font-semibold',
    ghost: 'text-textSecondary hover:text-textPrimary hover:bg-slate-100 font-medium',
    danger: 'bg-emergency hover:bg-red-800 text-white font-semibold shadow-xs focus-visible:ring-danger',
    success: 'bg-success hover:bg-emerald-800 text-white font-semibold shadow-xs focus-visible:ring-success',
  };

  const sizes = {
    sm: 'text-[13px] leading-[1.3] px-3 py-2 gap-1.5 min-h-[36px]',
    md: 'text-sm leading-[1.3] px-4 py-2.5 gap-2 min-h-[42px]',
    lg: 'text-[15px] leading-[1.3] px-6 py-3 gap-2.5 min-h-[48px]',
  };

  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" aria-hidden="true" />
      ) : (
        leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
    </button>
  );
};
