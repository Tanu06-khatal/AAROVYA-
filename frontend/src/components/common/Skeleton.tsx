import React from 'react';

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string;
  height?: string;
  className?: string;
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className = '',
  count = 1,
}) => {
  const baseClasses = 'animate-pulse bg-primary-100 rounded-xl';

  const variantStyles = {
    text: 'h-4 w-full rounded-md',
    circular: 'w-10 h-10 rounded-full flex-shrink-0',
    rectangular: 'w-full h-32 rounded-2xl',
    card: 'w-full h-44 rounded-3xl p-5 border border-borderLight',
  };

  const items = Array.from({ length: count });

  if (variant === 'card') {
    return (
      <div className="space-y-4 w-full" aria-busy="true" aria-label="Loading content">
        {items.map((_, i) => (
          <div key={i} className={`bg-white border border-borderLight rounded-3xl p-6 shadow-card space-y-4 ${className}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary-100 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-primary-100 rounded w-1/3 animate-pulse" />
                <div className="h-3 bg-primary-50 rounded w-1/4 animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-primary-50 rounded w-full animate-pulse" />
              <div className="h-3 bg-primary-50 rounded w-4/5 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 w-full" aria-busy="true" aria-label="Loading content">
      {items.map((_, i) => (
        <div
          key={i}
          style={{ width, height }}
          className={`${baseClasses} ${variantStyles[variant]} ${className}`}
        />
      ))}
    </div>
  );
};
