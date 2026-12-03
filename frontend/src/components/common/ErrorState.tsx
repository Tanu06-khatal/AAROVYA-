import React from 'react';
import { AlertOctagon, RotateCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to Load Clinical Data',
  message = 'A secure network or service interruption occurred. Your medical records remain safely encrypted in your locker.',
  onRetry,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`p-8 sm:p-12 text-center rounded-3xl border border-rose-200 bg-rose-50/50 flex flex-col items-center justify-center ${className}`}
    >
      <div className="p-3.5 rounded-2xl bg-rose-100 text-danger mb-4">
        <AlertOctagon className="w-8 h-8 text-danger" aria-hidden="true" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-navy">{title}</h3>
      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">{message}</p>
      {onRetry && (
        <div className="mt-6">
          <Button
            variant="primary"
            size="sm"
            onClick={onRetry}
            leftIcon={<RotateCw className="w-4 h-4" />}
          >
            Retry Connection
          </Button>
        </div>
      )}
    </div>
  );
};
