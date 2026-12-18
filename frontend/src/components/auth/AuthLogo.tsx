import React from 'react';
import { BrandLogo, BrandLogoProps } from '../common/BrandLogo';

/**
 * AuthLogo
 * Reuses the single global BrandLogo component with centralized
 * .brand-logo responsive sizing (64px desktop / 56px tablet / 44px mobile).
 */
export const AuthLogo: React.FC<BrandLogoProps> = (props) => {
  return <BrandLogo size="auth" {...props} />;
};
