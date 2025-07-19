import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { CancellationStep } from '@/hooks/useCancellationFlow';

interface ProgressIndicatorProps {
  currentStep: CancellationStep;
  variant: 'A' | 'B';
}

interface Step {
  id: CancellationStep;
  label: string;
  order: number;
}

const stepCircleVariants = cva(
  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
  {
    variants: {
      status: {
        completed: 'bg-green-500 text-white',
        current: 'bg-[#8952fc] text-white',
        pending: 'bg-gray-200 text-gray-600'
      }
    }
  }
);

const stepLabelVariants = cva(
  'text-sm font-medium',
  {
    variants: {
      status: {
        current: 'text-[#8952fc]',
        completed: 'text-green-600',
        pending: 'text-gray-500'
      }
    }
  }
);

const connectorVariants = cva(
  'h-0.5',
  {
    variants: {
      isCompleted: {
        true: 'bg-green-500',
        false: 'bg-gray-200'
      }
    }
  }
);

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep, variant }) => {
  // Define steps based on variant
  const getStepsForVariant = (variant: 'A' | 'B'): Step[] => {
    const baseSteps: Step[] = [
      { id: 'reason-selection', label: 'Reason', order: 1 }
    ];

    if (variant === 'B') {
      baseSteps.push({ id: 'downsell-offer', label: 'Special Offer', order: 2 });
      baseSteps.push({ id: 'confirmation', label: 'Confirm', order: 3 });
    } else {
      baseSteps.push({ id: 'confirmation', label: 'Confirm', order: 2 });
    }

    return baseSteps;
  };

  const steps = getStepsForVariant(variant);
  const currentStepOrder = steps.find(step => step.id === currentStep)?.order || 1;

  const getStepStatus = (stepOrder: number): 'completed' | 'current' | 'pending' => {
    if (stepOrder < currentStepOrder) return 'completed';
    if (stepOrder === currentStepOrder) return 'current';
    return 'pending';
  };

  return (
    <div className="px-6 py-4 border-b border-gray-200">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const status = getStepStatus(step.order);
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              <div className="flex items-center">
                {/* Step circle */}
                <div className={cn(stepCircleVariants({ status }))}>
                
                  {status === 'completed' ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.order
                  )}
                </div>
                
                {/* Step label */}
                <div className="ml-2">
                  <div className={cn(stepLabelVariants({ status }))}>
                  
                    {step.label}
                  </div>
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="flex-1 mx-4">
                  <div className={cn(connectorVariants({ isCompleted: step.order < currentStepOrder }))} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressIndicator; 