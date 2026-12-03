import React from 'react';
import { Link } from 'react-router-dom';

export interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'auth' | 'navbar';
  showSubtitle?: boolean;
  linkTo?: string;
  textColor?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'auth',
  showSubtitle = false,
  linkTo = '/',
}) => {
  const sizeStyles: Record<string, string> = {
    sm: 'h-9 max-h-9',
    md: 'h-11 max-h-11',
    navbar: 'navbar-brand-logo',
    lg: 'h-14 max-h-14 sm:h-16 sm:max-h-16',
    xl: 'h-20 max-h-20',
    auth: 'brand-logo',
  };

  const selectedSizeClass = sizeStyles[size] || 'brand-logo';

  const imageElement = (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/assets/aarovya-logo.png"
        alt="AAROVYA — Digital Health Locker"
        className={`${selectedSizeClass} w-auto object-contain transition-transform duration-150`}
        style={{
          aspectRatio: 'auto',
          backgroundColor: 'transparent',
          objectFit: 'contain',
          maxWidth: '100%',
        }}
      />
      {showSubtitle && (
        <span className="sr-only">AAROVYA — Intelligent Digital Health Locker</span>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link
        to={linkTo}
        className="inline-flex items-center hover:opacity-95 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-xl"
        title="AAROVYA Home"
      >
        {imageElement}
      </Link>
    );
  }

  return imageElement;
};
