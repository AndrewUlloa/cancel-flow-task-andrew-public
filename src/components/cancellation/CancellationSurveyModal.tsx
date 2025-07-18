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

  const resetFlow = () => {
    setView('initial');
    setAnswers({
      foundJobWithMigrateMate: null,
      rolesAppliedThroughMigrateMate: null,
      companiesEmailedDirectly: null,
      companiesInterviewedWith: null
    });
  };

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
      // Reset flow when modal closes
      resetFlow();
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

  // Controls which part of the flow is shown
  const [view, setView] = useState<'initial' | 'survey' | 'feedback'>('initial');

  // Feedback text state for step 2
  const [feedback, setFeedback] = useState<string>('');

  // Progress mapping: survey questions are Step 1
  const stepNumber = view === 'survey' ? 1 : view === 'feedback' ? 2 : null;

  const handleContinueFromSurvey = () => {
    if (isFormComplete) {
      // for now proceed to feedback step (step 2)
      setView('feedback');
    }
  };


  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(modalVariants({ isOpen }))}
        onClick={() => {
          resetFlow();
          onClose();
        }}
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
            {view !== 'initial' && (
              <button
                onClick={() => {
                  // For step 1 back, close modal externally
                  if (view === 'survey') {
                    onBack();
                  } else {
                    setView('initial');
                  }
                }}
                className="absolute left-5 hidden sm:flex items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="text-[16px] font-semibold">Back</span>
              </button>
            )}

            {/* Title and Progress */}
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 px-4 sm:px-0">
              <h2 className="text-[14px] sm:text-[16px] font-semibold text-[#41403d]">
                Subscription Cancellation
              </h2>
              {stepNumber !== null && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 1 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                    <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 2 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                    <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 3 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                  </div>
                  <span className="text-[12px] sm:text-[14px] text-[#62605c] tracking-[-0.28px]">
                    {`Step ${stepNumber} of 3`}
                  </span>
                </div>
              )}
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
          {/* Intro (view === 'initial') */}
          {view === 'initial' && (
            <>
            <div className="flex flex-row max-[500px]:flex-col p-3 sm:p-5 gap-3 sm:gap-5">
              {/* Mobile Hero Image */}
              <div className="w-full sm:hidden">
                <div className="relative w-full h-[122px] rounded-lg overflow-hidden">
                  <Image
                    src="https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/empire-state-compressed.jpg"
                    alt="Empire State Building"
                    fill
                    sizes="100vw"
                    className="object-cover"
                    priority
                    unoptimized
                  />
                  <div className="absolute inset-0 rounded-lg border-t-2 border-white/30 shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)]" />
                  <div className="absolute inset-0 shadow-[0px_-6px_4px_0px_inset_rgba(0,0,0,0.5)] rounded-lg" />
                </div>
              </div>

              {/* Text Section */}
              <div
                className="w-full min-w-0 space-y-5"
                style={{ flexBasis: 'clamp(260px,55%,540px)' }}
              >

                <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
                  Hey mate,<br className="hidden sm:block" />Quick one before you go.
                </h1>
                <h2 className="text-[22px] sm:text-[36px] italic font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
                  Have you found a job yet?
                </h2>
                <p className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.8px]">
                  Whatever your answer, we just want to help you take the next step. With visa support, or by hearing how we can do better.
                </p>
                {/* CTAs for desktop/tablet */}
                <div className="hidden sm:flex flex-col gap-2 w-full">
                  <Button
                    variant="secondary"
                    className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
                    onClick={() => setView('survey')}
                  >
                    Yes, I’ve found a job
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
                    onClick={() => setView('survey')}
                  >
                    Not yet – I’m still looking
                  </Button>
                </div>
              </div>

              {/* Desktop Right Image */}
              <div
                className="hidden sm:block w-full h-full"
                style={{ flexBasis: 'clamp(180px,45%,400px)' }}
              >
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

            {/* Mobile bottom CTA container */}
            <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full">
              <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
                <Button
                  variant="secondary"
                  className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
                  onClick={() => setView('survey')}
                >
                  Yes, I’ve found a job
                </Button>
                <Button
                  variant="secondary"
                  className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
                  onClick={() => setView('survey')}
                >
                  Not yet – I’m still looking
                </Button>
              </div>
            </div>
            </>
          )}

          {/* (Former congrats view removed) */}

          {/* Survey (view === 'survey') – existing content */}
          {view === 'survey' && (
          <div
            className="flex flex-row max-[500px]:flex-col p-3 sm:p-5 gap-3 sm:gap-5"
          >
            {/* Main Content */}
            <div
              className="w-full min-w-0 space-y-3 sm:space-y-5"
              style={{ flexBasis: 'clamp(260px,55%,540px)' }}>
              {/* Mobile Back Button */}
              <button
                onClick={() => {
                  if (view === 'survey') {
                    onBack();
                  } else {
                    setView('initial');
                  }
                }}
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
                  onClick={handleContinueFromSurvey}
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
          )}

          {/* Mobile Continue Button – only when on survey view */}
          {view === 'survey' && (
            <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full">
              <div className="flex flex-col items-center justify-end w-full">
                <div className="flex flex-col gap-2 items-center justify-end pb-0 pt-3 px-3 w-full">
                  <Button
                    onClick={handleContinueFromSurvey}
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
          )}

          {/* Feedback (view === 'feedback') */}
          {view === 'feedback' && (
            <div className="flex flex-row p-5 gap-5">
              {/* Form Section */}
              <div className="flex-1 space-y-5 min-w-0" style={{ flexBasis: 'clamp(260px,55%,540px)' }}>
                <button
                  onClick={() => setView('survey')}
                  className="flex sm:hidden items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors mb-3"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span className="text-[12px] font-semibold">Back</span>
                </button>

                <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] tracking-[-0.03em] leading-[36px]">
                  What’s one thing you wish we could’ve helped you with?
                </h1>
                <p className="text-[14px] text-[#41403d] max-w-[395px] tracking-[-0.8px]">
                  We’re always looking to improve, your thoughts can help Migrate Mate more useful for others.*
                </p>

                <div className="relative w-full">
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={6}
                    id="feedback-textarea"
                    className="peer w-full h-[150px] border border-[#62605c] rounded-lg px-3 pt-3 pb-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#8952fc] text-warm-gray-800 placeholder-transparent placeholder-warm-gray-700 transition-all duration-300 ease-out peer-focus:pt-6 peer-not-placeholder-shown:pt-6"
                    maxLength={500}
                    placeholder=" "
                  />
                  {/* Floating Label */}
                  <label
                    htmlFor="feedback-textarea"
                    className="absolute left-3 top-3 text-[16px] text-warm-gray-700 pointer-events-none transition-all duration-300 ease-out bg-white px-1 z-10
                      peer-placeholder-shown:top-3 peer-placeholder-shown:text-[16px] peer-placeholder-shown:bg-transparent
                      peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:bg-white peer-focus:px-1
                      peer-not-placeholder-shown:-top-2.5 peer-not-placeholder-shown:text-[12px] peer-not-placeholder-shown:bg-white peer-not-placeholder-shown:px-1"
                  >
                    Share your thoughts*
                  </label>

                </div>

                {/* Character counter below textarea */}
                <div className={cn(
                  'mt-1 text-right text-[12px] select-none',
                  feedback.length < 25 ? 'text-warm-gray-700' : 'text-brand-primary'
                )}>
                  Min 25 characters ({feedback.length}/25)
                </div>

                <Button
                  onClick={() => onContinue(answers)}
                  disabled={feedback.length < 25}
                  className={cn(
                    'w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]',
                    feedback.length >= 25
                      ? 'bg-[#8952fc] text-white hover:bg-[#7c3aed]'
                      : 'bg-[#e6e6e6] text-[#b5b3af] cursor-not-allowed'
                  )}
                >
                  Continue
                </Button>
              </div>

              {/* Right Image */}
              <div className="hidden sm:block w-full h-full" style={{ flexBasis: 'clamp(180px,45%,400px)' }}>
                <div className="relative w-full h-[417px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden">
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
          )}
        </div>
      </div>
    </>
  );
};

export default CancellationSurveyModal; 