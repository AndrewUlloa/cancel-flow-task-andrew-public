import React, { useState } from 'react';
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
  'fixed inset-0 z-50 flex items-center justify-center p-4 min-h-screen',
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
  'flex-1 px-6 py-3 text-sm font-normal text-center border rounded transition-all duration-200',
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
  // Debug logging
  React.useEffect(() => {
    console.log('CancellationSurveyModal isOpen changed:', isOpen);
  }, [isOpen]);
  const [answers, setAnswers] = useState<SurveyAnswers>({
    foundJobWithMigrateMate: null,
    rolesAppliedThroughMigrateMate: null,
    companiesEmailedDirectly: null,
    companiesInterviewedWith: null
  });

  const isFormComplete = Object.values(answers).every(answer => answer !== null);

  const handleAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K]
  ) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleContinue = () => {
    if (isFormComplete) {
      onContinue(answers);
    }
  };

  const cityImageUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='skyGradient' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%234f46e5;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%237c3aed;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23skyGradient)' rx='12'/%3E%3C/svg%3E";

  // Fallback styles if CVA fails
  const fallbackModalStyle = isOpen 
    ? { position: 'fixed' as const, inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', minHeight: '100vh', pointerEvents: 'auto' as const }
    : { position: 'fixed' as const, inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', minHeight: '100vh', pointerEvents: 'none' as const };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(modalVariants({ isOpen }))}
        style={fallbackModalStyle}
        onClick={onClose}
      >
        <div
          className={cn(
            'absolute inset-0 bg-black/50 transition-opacity ease-out duration-300',
            isOpen ? 'opacity-100' : 'opacity-0'
          )}
          style={{
            backdropFilter: isOpen ? 'blur(12px)' : 'blur(0px)',
            WebkitBackdropFilter: isOpen ? 'blur(12px)' : 'blur(0px)'
          }}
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
          <div className="flex flex-col sm:flex-row p-3 sm:p-5 gap-3 sm:gap-5">
            {/* Main Content */}
            <div className="flex-1 space-y-3 sm:space-y-5">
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
                <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-1.1px] sm:tracking-[-1.08px]">
                  Congrats on the new role! 🎉
                </h1>
              </div>

              {/* Mobile Divider */}
              <div className="w-full h-px bg-[#e6e6e6] sm:hidden" />

              {/* Questions */}
              <div className="space-y-6 sm:space-y-9">
                {/* Question 1 */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.8px]">
                    Did you find this job with MigrateMate?*
                  </h3>
                  <div className="flex gap-2 h-[30px]">
                    <button
                      onClick={() => handleAnswer('foundJobWithMigrateMate', 'yes')}
                      className={cn(optionButtonVariants({ 
                        selected: answers.foundJobWithMigrateMate === 'yes' 
                      }))}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleAnswer('foundJobWithMigrateMate', 'no')}
                      className={cn(optionButtonVariants({ 
                        selected: answers.foundJobWithMigrateMate === 'no' 
                      }))}
                    >
                      No
                    </button>
                  </div>
                </div>

                {/* Question 2 */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.8px]">
                    How many roles did you <span className="underline">apply</span> for through Migrate Mate?*
                  </h3>
                  <div className="flex gap-2 h-[30px]">
                    {['0', '1-5', '6-20', '20+'].map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer('rolesAppliedThroughMigrateMate', option as any)}
                        className={cn(optionButtonVariants({ 
                          selected: answers.rolesAppliedThroughMigrateMate === option 
                        }))}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question 3 */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.8px]">
                    How many companies did you <span className="underline">email</span> directly?*
                  </h3>
                  <div className="flex gap-2 h-[30px]">
                    {['0', '1-5', '6-20', '20+'].map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer('companiesEmailedDirectly', option as any)}
                        className={cn(optionButtonVariants({ 
                          selected: answers.companiesEmailedDirectly === option 
                        }))}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question 4 */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.6px] sm:tracking-[-0.8px]">
                    How many different companies did you <span className="underline">interview</span> with?*
                  </h3>
                  <div className="flex gap-2 h-[30px]">
                    {['0', '1-2', '3-5', '5+'].map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer('companiesInterviewedWith', option as any)}
                        className={cn(optionButtonVariants({ 
                          selected: answers.companiesInterviewedWith === option 
                        }))}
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
                    "w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.32px]",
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
            <div className="hidden sm:block w-[400px] h-full">
              <div className="w-full h-[400px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden">
                <img 
                  src={cityImageUrl}
                  alt="Empire State Building"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to data URI if image fails to load
                    e.currentTarget.src = cityImageUrl;
                  }}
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
                    "w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.32px]",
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