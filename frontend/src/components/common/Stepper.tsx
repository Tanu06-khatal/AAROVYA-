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

          const stepAccents = [
            { active: 'bg-emerald-600 border-emerald-600 text-white ring-emerald-100', text: 'text-emerald-700' },
            { active: 'bg-sky-600 border-sky-600 text-white ring-sky-100', text: 'text-sky-700' },
            { active: 'bg-amber-500 border-amber-500 text-white ring-amber-100', text: 'text-amber-700' },
            { active: 'bg-violet-600 border-violet-600 text-white ring-violet-100', text: 'text-violet-700' },
          ];
          const accent = stepAccents[index % stepAccents.length];

          return (
            <li
              key={step.id}
              data-step-state={isCompleted ? 'completed' : isCurrent ? 'current' : 'upcoming'}
              className={`relative flex-1 flex flex-col items-center ${
                index !== steps.length - 1 ? 'pr-4 sm:pr-8' : ''
              }`}
            >
              {/* Connector line */}
              {index !== steps.length - 1 && (
                <div
                  data-step-connector="true"
                  aria-hidden="true"
                  className={`absolute top-4.5 left-1/2 w-full h-1 rounded-full -z-0 transition-colors duration-200 ${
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
                  relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 select-none
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                  ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-50'
                      : isCurrent
                      ? `border-2 ${accent.active} ring-4 font-extrabold shadow-sm`
                      : 'border-2 border-slate-300 bg-white text-slate-500'
                  }
                  ${isClickable ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
                `}
              >
                {isCompleted ? <Check className="w-4 h-4 text-white" aria-hidden="true" /> : index + 1}
              </button>

              <div className="mt-2.5 text-center">
                <span
                  className={`block text-[13px] font-bold leading-tight ${
                    isCurrent ? accent.text : isCompleted ? 'text-textPrimary' : 'text-slate-500'
                  }`}
                >
                  {step.title}
                </span>
                {step.description && (
                  <span className="hidden sm:block text-[11.5px] text-textSecondary mt-0.5">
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
