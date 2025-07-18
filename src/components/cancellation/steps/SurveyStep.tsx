import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import { SurveyAnswers } from '../CancellationSurveyModal';

type SurveyOption = 'yes' | 'no' | '0' | '1-5' | '6-20' | '20+' | '1-2' | '3-5' | '5+';

interface SurveyStepProps {
  answers: SurveyAnswers;
  onAnswer: (key: keyof SurveyAnswers, value: SurveyOption) => void;
  onNext: () => void;
  onBack: () => void;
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

const SurveyStep: React.FC<SurveyStepProps> = ({ answers, onAnswer, onNext, onBack }) => {
  const isFormComplete = Object.values(answers).every(answer => answer !== null);

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div
        className="w-full min-w-0 space-y-3 sm:space-y-5"
        
      >
        {/* Mobile Back Button */}
        <button
          onClick={onBack}
          className="flex sm:hidden items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors mb-3"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-[12px] font-semibold">Back</span>
        </button>

        {/* Header */}
        <div>
          <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
            Congrats on the new role! 🎉
          </h1>
        </div>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-[#e6e6e6] sm:hidden" />

        {/* Questions */}
        <div className="space-y-6 sm:space-y-9">
          {/* Question 1 */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.05em] leading-[21px]">
              Did you find this job with MigrateMate?*
            </h3>
            <div className="flex gap-2 h-[30px]">
              <button
                onClick={() => onAnswer('foundJobWithMigrateMate', 'yes')}
                className={cn(optionButtonVariants({
                  selected: answers.foundJobWithMigrateMate === 'yes'
                }), 'rounded-[4px] h-[30px] px-6')}
              >
                Yes
              </button>
              <button
                onClick={() => onAnswer('foundJobWithMigrateMate', 'no')}
                className={cn(optionButtonVariants({
                  selected: answers.foundJobWithMigrateMate === 'no'
                }), 'rounded-[4px] h-[30px] px-6')}
              >
                No
              </button>
            </div>
          </div>

          {/* Question 2 */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.05em] leading-[21px]">
              How many roles did you <span className="underline">apply</span> for through Migrate Mate?*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-5', '6-20', '20+'].map((option) => (
                <button
                  key={option}
                  onClick={() => onAnswer('rolesAppliedThroughMigrateMate', option as SurveyOption)}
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
            <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.05em] leading-[21px]">
              How many companies did you <span className="underline">email</span> directly?*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-5', '6-20', '20+'].map((option) => (
                <button
                  key={option}
                  onClick={() => onAnswer('companiesEmailedDirectly', option as SurveyOption)}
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
            <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.05em] leading-[21px]">
              How many different companies did you <span className="underline">interview</span> with?*
            </h3>
            <div className="flex gap-2 h-[30px]">
              {['0', '1-2', '3-5', '5+'].map((option) => (
                <button
                  key={option}
                  onClick={() => onAnswer('companiesInterviewedWith', option as SurveyOption)}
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

        {/* Desktop Divider */}
        <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />

        {/* Desktop Continue Button */}
        <div className="hidden sm:block w-full">
          <Button
            onClick={onNext}
            disabled={!isFormComplete}
            className={cn(
              "w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]",
              isFormComplete
                ? "bg-[#8952fc] text-white hover:bg-[#7c3aed]"
                : "bg-[#e6e6e6] text-[#b5b3af] cursor-not-allowed"
            )}
          >
            Continue
          </Button>
        </div>
      </div>

      {/* Desktop Right Image */}
      

      {/* Mobile Continue Button */}
      <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full">
        <div className="flex flex-col items-center justify-end w-full">
          <div className="flex flex-col gap-2 items-center justify-end pb-0 pt-3 px-3 w-full">
            <Button
              onClick={onNext}
              disabled={!isFormComplete}
              className={cn(
                'w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]',
                isFormComplete
                  ? 'bg-[#8952fc] text-white hover:bg-[#7c3aed]'
                  : 'bg-[#e6e6e6] text-[#b5b3af] cursor-not-allowed'
              )}
            >
              Continue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurveyStep;
