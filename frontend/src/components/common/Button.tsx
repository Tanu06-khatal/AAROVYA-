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
    'aarovya-btn inline-flex items-center justify-center rounded-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary active:scale-[0.99] disabled:opacity-55 disabled:pointer-events-none disabled:active:scale-100 select-none cursor-pointer';

  const variants = {
    primary: 'aarovya-btn--primary bg-primary hover:bg-primary-hover text-white font-semibold shadow-xs',
    secondary: 'aarovya-btn--secondary bg-primary-50 text-primary hover:bg-primary-100 border border-borderLight font-semibold',
    outline: 'aarovya-btn--outline bg-white border border-borderStrong text-textPrimary hover:bg-surfaceElevated hover:border-primary hover:text-primary font-semibold',
    ghost: 'aarovya-btn--ghost text-textSecondary hover:text-textPrimary hover:bg-surfaceElevated font-medium',
    danger: 'aarovya-btn--danger bg-emergency hover:bg-red-800 text-white font-semibold shadow-xs focus-visible:ring-danger',
    success: 'aarovya-btn--success bg-success hover:bg-emerald-800 text-white font-semibold shadow-xs focus-visible:ring-success',
  };

  const sizes = {
    sm: 'aarovya-btn--sm text-[13px] leading-[1.3] px-3 py-2 gap-1.5 min-h-[36px]',
    md: 'aarovya-btn--md text-sm leading-[1.3] px-4 py-2.5 gap-2 min-h-[42px]',
    lg: 'aarovya-btn--lg text-[15px] leading-[1.3] px-6 py-3 gap-2.5 min-h-[48px]',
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
        <span className="aarovya-btn__icon" aria-hidden="true">
          <Loader2 className="w-4 h-4 animate-spin text-current" />
        </span>
      ) : (
        leftIcon && (
          <span className="aarovya-btn__icon flex-shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="aarovya-btn__icon flex-shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
};
