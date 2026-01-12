import React, { useState, useEffect } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { SurveyAnswers } from '../CancellationSurveyModal';
import { Variant } from '@/hooks/useABTesting';
import Button from '@/components/ui/Button';
import { toast } from 'sonner';

type SurveyOption = 'yes' | 'no' | '0' | '1-5' | '6-20' | '20+' | '1-2' | '3-5' | '5+';

interface SurveyStepProps {
  answers: SurveyAnswers;
  onAnswer: (key: keyof SurveyAnswers, value: SurveyOption) => void;
  onAcceptOffer: () => void;
  variant: Variant;
  onCompletionChange: (isComplete: boolean) => void;
  monthlyPrice: number; // Price in cents
  isOfferDisabled: boolean;
  userHasFoundJob: boolean | null;
}

const optionButtonVariants = cva(
  'flex-1 px-6 py-3 text-[14px] font-normal text-center border transition-all duration-200 leading-[100%] tracking-[-0.02em]',
  {
    variants: {
      selected: {
        true: 'bg-[#8952fc] text-white border-[#8952fc]',
        false: 'bg-[#f6f6f6] text-[#62605c] border-[#f6f6f6] hover:bg-gray-200'
      }
    }
  }
);

const SurveyStep: React.FC<SurveyStepProps> = ({ answers, onAnswer, onAcceptOffer, variant, onCompletionChange, monthlyPrice, isOfferDisabled, userHasFoundJob }) => {
  const [showError, setShowError] = useState(false);

  const originalPrice = monthlyPrice / 100;
  const discountedPrice = originalPrice / 2;

  const isSurveyComplete = userHasFoundJob === true
    ? // If user found a job: 4 questions (including foundJobWithMigrateMate)
      answers.foundJobWithMigrateMate !== null &&
      answers.rolesAppliedThroughMigrateMate !== null &&
      answers.companiesEmailedDirectly !== null &&
      answers.companiesInterviewedWith !== null
    : userHasFoundJob === false
    ? // If user hasn't found a job: 3 questions (excluding foundJobWithMigrateMate)
      answers.rolesAppliedThroughMigrateMate !== null &&
      answers.companiesEmailedDirectly !== null &&
      answers.companiesInterviewedWith !== null
    : false; // If userHasFoundJob is null, not complete

  useEffect(() => {
    onCompletionChange(isSurveyComplete);
  }, [isSurveyComplete, onCompletionChange]);

  const handleAcceptOfferClick = () => {
    if (isSurveyComplete) {
      setShowError(false);
      onAcceptOffer();
    } else {
      setShowError(true);
      toast.error('Please complete the survey', {
        description: 'Mind letting us know why you\'re cancelling? It helps us understand your experience and improve the platform.'
      });
    }
  };

  const handleAnswerClick = (key: keyof SurveyAnswers, value: SurveyOption) => {
    if (showError) {
      setShowError(false);
    }
    onAnswer(key, value);
  };

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div
        className="w-full min-w-0 space-y-3 sm:space-y-5"
        
      >
        {/* Header */}
        <div>
          <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
            Help us understand how you were using Migrate Mate.
          </h1>
        </div>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-[#e6e6e6] sm:hidden" />

        {/* Questions */}
        <div className="space-y-6 sm:space-y-9">
          {/* Question 1: Only show if user has found a job */}
          {userHasFoundJob === true && (
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-[16px] font-semibold text-[#62605c] tracking-[-0.8px] leading-[21px]">
                Did you find your job through Migrate Mate?*
              </h3>
              <div className="flex gap-2 h-[30px]">
                {['yes', 'no'].map((option) => (
                  <button
                    key={option}
                    onClick={() => handleAnswerClick('foundJobWithMigrateMate', option as SurveyOption)}
                    className={cn(optionButtonVariants({
                      selected: answers.foundJobWithMigrateMate === option
                    }), 'rounded-[4px] h-[30px] px-6')}
                  >
                    {option === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Question 2 */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-[16px] font-semibold text-[#62605c] tracking-[-0.8px] leading-[21px]">
              How many roles did you <span className="underline">apply</span> for through Migrate Mate?{'\u00A0'}*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-5', '6-20', '20+'].map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswerClick('rolesAppliedThroughMigrateMate', option as SurveyOption)}
                  className={cn(optionButtonVariants({
                    selected: answers.rolesAppliedThroughMigrateMate === option
                  }), 'rounded-[4px] h-[30px] px-6')}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3 */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-[16px] font-semibold text-[#62605c] tracking-[-0.8px] leading-[21px]">
              How many companies did you <span className="underline">email</span> directly?{'\u00A0'}*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-5', '6-20', '20+'].map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswerClick('companiesEmailedDirectly', option as SurveyOption)}
                  className={cn(optionButtonVariants({
                    selected: answers.companiesEmailedDirectly === option
                  }), 'rounded-[4px] h-[30px] px-6')}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Question 4 */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-[16px] font-semibold text-[#62605c] tracking-[-0.8px] leading-[21px]">
              How many different companies did you <span className="underline">interview</span> with?{'\u00A0'}*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-2', '3-5', '5+'].map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswerClick('companiesInterviewedWith', option as SurveyOption)}
                  className={cn(optionButtonVariants({
                    selected: answers.companiesInterviewedWith === option
                  }), 'rounded-[4px] h-[30px] px-6')}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        {variant === 'B' && userHasFoundJob === false && (
          <div className="space-y-2">
            {userHasFoundJob === false && (
              <>
                <Button
                  variant="primary"
                  className="w-full h-10 rounded-lg bg-[#4abf71] hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  onClick={handleAcceptOfferClick}
                  disabled={isOfferDisabled}
                >
                  <div className="flex flex-row justify-center items-center gap-1 text-white">
                    <span className="text-[16px] font-semibold tracking-[-0.02em] leading-none">Get 50% off</span>
                    <span>|</span>
                    <div className="flex flex-row items-end gap-1">
                      <span className="text-[16px] font-semibold leading-none tracking-[-0.02em]">${discountedPrice.toFixed(2)}</span>
                      <span className="line-through text-white/50 text-xs font-normal tracking-[-0.02em] leading-none">
                        ${originalPrice}
                      </span>
                    </div>
                  </div>
                </Button>
                {isOfferDisabled ? (
                  <p className="text-xs text-center text-gray-500 italic tracking-[-0.6px]">
                    You have already claimed this offer in the current billing period.
                  </p>
                ) : (
                  <p className="text-xs text-center text-[#62605c] italic tracking-[-0.6px]">
                    You won&apos;t be charged until your next billing date.
                  </p>
                )}
              </>
            )}
          </div>
        )}
        
        {/* Desktop Divider */}
        <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />
      </div>

      {/* Desktop Right Image */}
      
    </div>
  );
};

export default SurveyStep;
