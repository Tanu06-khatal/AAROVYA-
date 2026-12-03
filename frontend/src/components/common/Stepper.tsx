import React from 'react';
import { Check } from 'lucide-react';

export interface StepItem {
  id: string;
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStepIndex: number; // 0-based index
  onStepClick?: (index: number) => void;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStepIndex,
  onStepClick,
  className = '',
}) => {
  return (
    <nav aria-label="Progress" className={`w-full ${className}`}>
      <ol className="flex items-center justify-between w-full">
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isClickable = !!onStepClick && index <= currentStepIndex;

          return (
            <li
              key={step.id}
              className={`relative flex-1 flex flex-col items-center ${
                index !== steps.length - 1 ? 'pr-4 sm:pr-8' : ''
              }`}
            >
              {/* Connector line */}
              {index !== steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-4 left-1/2 w-full h-0.5 -z-0 transition-colors duration-200 ${
                    index < currentStepIndex ? 'bg-primary' : 'bg-slate-200'
                  }`}
                />
              )}

              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick?.(index)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`
                  relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-200 select-none
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                  ${
                    isCompleted
                      ? 'bg-primary text-white shadow-xs'
                      : isCurrent
                      ? 'border-2 border-primary bg-white text-primary ring-4 ring-primary-50 font-extrabold'
                      : 'border-2 border-slate-300 bg-white text-slate-400'
                  }
                  ${isClickable ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
                `}
              >
                {isCompleted ? <Check className="w-4 h-4 text-white" aria-hidden="true" /> : index + 1}
              </button>

              <div className="mt-2 text-center">
                <span
                  className={`block text-xs font-bold leading-tight ${
                    isCurrent ? 'text-primary' : isCompleted ? 'text-navy' : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </span>
                {step.description && (
                  <span className="hidden sm:block text-[10px] text-textSecondary mt-0.5">
                    {step.description}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
