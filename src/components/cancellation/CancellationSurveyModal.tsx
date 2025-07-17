import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface SurveyAnswers {
  foundJobWithMigrateMate: 'yes' | 'no' | null;
  rolesAppliedThroughMigrateMate: '0' | '1-5' | '6-20' | '20+' | null;
  companiesEmailedDirectly: '0' | '1-5' | '6-20' | '20+' | null;
  companiesInterviewedWith: '0' | '1-2' | '3-5' | '5+' | null;
}

interface CancellationSurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
  onContinue: (answers: SurveyAnswers) => void;
}

const modalVariants = cva(
  'fixed inset-0 z-50 flex items-center justify-center min-h-screen w-screen p-0 sm:p-4',
  {
    variants: {
      isOpen: {
        true: 'pointer-events-auto',
        false: 'pointer-events-none'
      }
    }
  }
);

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

const CancellationSurveyModal: React.FC<CancellationSurveyModalProps> = ({
  isOpen,
  onClose,
  onBack,
  onContinue
}) => {
  const [answers, setAnswers] = useState<SurveyAnswers>({
    foundJobWithMigrateMate: null,
    rolesAppliedThroughMigrateMate: null,
    companiesEmailedDirectly: null,
    companiesInterviewedWith: null
  });

  // Disable body scroll when modal is open
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    }

    // Cleanup on unmount or when modal closes
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen]);

  const isFormComplete = Object.values(answers).every(answer => answer !== null);

  const handleAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K]
  ) => {
    setAnswers(prev => ({
      ...prev,
      [key]: prev[key] === value ? null : value
    }));
  };

  const handleContinue = () => {
    if (isFormComplete) {
      onContinue(answers);
    }
  };



  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(modalVariants({ isOpen }))}
        onClick={onClose}
      >
        <div
          className={cn(
            'absolute inset-0 bg-black/50 transition-[opacity,backdrop-filter] ease-out duration-300',
            isOpen ? 'opacity-100 backdrop-blur-[12px]' : 'opacity-0 backdrop-blur-0'
          )}
        />
        
        {/* Modal Content */}
        <div 
          className={cn(
            'relative bg-white shadow-[0px_0px_20px_0px_rgba(0,0,0,0.25)] w-full max-h-[100vh] overflow-hidden',
            'sm:rounded-[20px] sm:max-w-[1000px]',
            'rounded-[16px] max-w-[320px] mx-auto',
            'transition-all ease-out duration-300 transform',
            isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative flex items-center justify-center px-0 py-[18px] h-[60px] border-b border-[#e6e6e6]">
            {/* Desktop Back Button */}
            <button
              onClick={onBack}
              className="absolute left-5 hidden sm:flex items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-[16px] font-semibold">Back</span>
            </button>

            {/* Title and Progress */}
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 px-4 sm:px-0">
              <h2 className="text-[14px] sm:text-[16px] font-semibold text-[#41403d]">
                Subscription Cancellation
              </h2>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <div className="w-6 h-2 bg-[#b5b3af] rounded-[50px]" />
                  <div className="w-6 h-2 bg-[#e6e6e6] rounded-[50px]" />
                  <div className="w-6 h-2 bg-[#e6e6e6] rounded-[50px]" />
                </div>
                <span className="text-[12px] sm:text-[14px] text-[#62605c] tracking-[-0.28px]">
                  Step 1 of 3
                </span>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-5 w-6 h-6 text-[#62605c] hover:text-[#41403d] transition-colors"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div
            className="flex flex-row max-[500px]:flex-col p-3 sm:p-5 gap-3 sm:gap-5">
            {/* Main Content */}
            <div
              className="w-full min-w-0 space-y-3 sm:space-y-5"
              style={{ flexBasis: 'clamp(260px,55%,540px)' }}>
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
                      onClick={() => handleAnswer('foundJobWithMigrateMate', 'yes')}
                      className={cn(optionButtonVariants({ 
                        selected: answers.foundJobWithMigrateMate === 'yes' 
                      }), 'rounded-[4px] h-[30px] px-6')}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleAnswer('foundJobWithMigrateMate', 'no')}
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
                        onClick={() => handleAnswer('rolesAppliedThroughMigrateMate', option as '0' | '1-5' | '6-20' | '20+')}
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
                        onClick={() => handleAnswer('companiesEmailedDirectly', option as '0' | '1-5' | '6-20' | '20+')}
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
                        onClick={() => handleAnswer('companiesInterviewedWith', option as '0' | '1-2' | '3-5' | '5+')}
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
                  onClick={handleContinue}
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
            <div
              className="hidden sm:block w-full h-full"
              style={{ flexBasis: 'clamp(180px,45%,400px)' }}>
              <div className="relative w-full h-[512px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden">
                <Image
                  src="https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/empire-state-compressed.jpg"
                  alt="Empire State Building"
                  fill
                  sizes="(min-width: 1000px) 45vw, (min-width: 640px) 100vw, 100vw"
                  className="object-cover min-w-0"
                  priority
                  unoptimized
                />
              </div>
            </div>
          </div>

          {/* Mobile Continue Button */}
          <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full">
            <div className="flex flex-col items-center justify-end w-full">
              <div className="flex flex-col gap-2 items-center justify-end pb-0 pt-3 px-3 w-full">
                <Button
                  onClick={handleContinue}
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
          </div>
        </div>
      </div>
    </>
  );
};

export default CancellationSurveyModal; 