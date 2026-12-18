import React from 'react';
import { Link } from 'react-router-dom';

export interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'auth' | 'navbar';
  showSubtitle?: boolean;
  linkTo?: string;
  surface?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'auth',
  showSubtitle = false,
  linkTo = '/',
  surface = 'light',
}) => {
  const sizeStyles: Record<string, string> = {
    sm: 'h-11 max-h-12',
    md: 'h-12 max-h-14',
    navbar: 'navbar-brand-logo',
    lg: 'h-14 max-h-16 sm:h-16',
    xl: 'h-16 sm:h-20 max-h-24',
    auth: 'brand-logo',
  };

  const selectedSizeClass = sizeStyles[size] || 'brand-logo';

  const imageElement = (
    <div
      className={`brand-logo-wrap inline-flex items-center select-none ${
        surface === 'dark'
          ? 'bg-white/95 px-3 py-1.5 rounded-xl shadow-sm border border-white/30'
          : ''
      } ${className}`}
    >
      <img
        src="/assets/aarovya-logo.png"
        alt="AAROVYA — Unified Digital Health Locker"
        className={`${selectedSizeClass} w-auto object-contain transition-transform duration-150`}
        style={{
          aspectRatio: 'auto',
          backgroundColor: 'transparent',
          objectFit: 'contain',
          maxWidth: '100%',
        }}
      />
      {showSubtitle && (
        <span className="sr-only">AAROVYA — Unified Digital Health Locker</span>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link
        to={linkTo}
        className="inline-flex items-center hover:opacity-95 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        title="AAROVYA Home"
      >
        {imageElement}
      </Link>
    );
  }

  return imageElement;
};
