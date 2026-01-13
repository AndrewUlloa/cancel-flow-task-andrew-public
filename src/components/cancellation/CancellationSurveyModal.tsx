import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ModalLayout from './layouts/ModalLayout';
import InitialStep from './steps/InitialStep';
import SurveyStep from './steps/SurveyStep';
import KeepSubscriptionStep from './steps/KeepSubscriptionStep';
import FeedbackStep from './steps/FeedbackStep';
import VisaHelpStep from './steps/VisaHelpStep';
import CompletionStep from './steps/CompletionStep';
import SharedImage from './SharedImage';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useABTesting } from '@/hooks/useABTesting';
import ReasonStep from './steps/ReasonStep';
import CompletionStepB from './steps/CompletionStepB';
import DiscountConfirmationStep from './steps/DiscountConfirmationStep';
import { useCancellationFlow } from '@/hooks/useCancellationFlow';
import { toast } from 'sonner';

export interface SurveyAnswers {
  foundJobWithMigrateMate: 'yes' | 'no' | null;
  rolesAppliedThroughMigrateMate: '0' | '1-5' | '6-20' | '20+' | null;
  companiesEmailedDirectly: '0' | '1-5' | '6-20' | '20+' | null;
  companiesInterviewedWith: '0' | '1-2' | '3-5' | '5+' | null;
}

interface CancellationSurveyModalProps {
  isOpen: boolean;
  onClose: (options?: { shouldRefresh?: boolean }) => void;
  onBack: () => void;
  userId: string;
  subscriptionId: string;
  monthlyPrice: number;
  currentPeriodEnd?: string;
  isOfferDisabled: boolean;
}

const stepVariants = {
  hidden: (custom: { isInitialRender: boolean }) => ({
    // Start slightly smaller (except on the very first render of the modal)
    opacity: 0,
    scale: custom.isInitialRender ? 1 : 0.95,
  }),
  visible: {
    // Fully visible at normal size
    opacity: 1,
    scale: 1,
  },
  exit: {
    // Fade out while growing slightly to add depth
    opacity: 0,
    scale: 1.05,
  },
};

const stepOrder = {
  initial: 0,
  'keep-subscription': 1,
  survey: 2,
  reason: 3,
  'discount-confirmation': 3.5,
  feedback: 4,
  visaHelp: 5,
  completion: 4, // For variant B, completion is after reason
};

// No variant calculation needed; image fills parent height.

const CancellationSurveyModal: React.FC<CancellationSurveyModalProps> = ({
  isOpen,
  onClose,
  onBack,
  userId,
  subscriptionId,
  monthlyPrice,
  currentPeriodEnd,
  isOfferDisabled,
}) => {
  const { variant } = useABTesting(userId);
  const {
    cancellationData,
    setSurveyData,
    confirmCancellation,
    resetFlow,
    acceptDownsell,
  } = useCancellationFlow({ userId, subscriptionId, monthlyPrice, currentPeriodEnd });

  const [view, setView] = useState<'initial' | 'survey' | 'feedback' | 'visaHelp' | 'completion' | 'keep-subscription' | 'reason' | 'discount-confirmation'>('initial');
  const [userHasFoundJob, setUserHasFoundJob] = useState<boolean | null>(null);
  const [direction, setDirection] = useState(1);
  const [isInitialRender, setIsInitialRender] = useState(true);
  const [showCompletionHighlight, setShowCompletionHighlight] = useState(false);
  const [isSurveyStepComplete, setIsSurveyStepComplete] = useState(false);
  const [cancellationReason, setCancellationReason] = useState<string | null>(null);
  const [isReasonStepComplete, setIsReasonStepComplete] = useState(false);
  const [shouldRefreshOnClose, setShouldRefreshOnClose] = useState(false);

  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      // Store the current scroll position
      const scrollY = window.scrollY;
      
      // Delay scroll prevention to not interfere with modal opening animation
      const timeoutId = setTimeout(() => {
        // Prevent scrolling
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = '100%';
      }, 50); // Small delay to let modal animation start
      
      return () => {
        clearTimeout(timeoutId);
        // Restore scrolling
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        
        // Restore scroll position
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setView('initial');
      setIsInitialRender(true);
      setShowCompletionHighlight(false);
      setCancellationReason(null);
      setUserHasFoundJob(null);
      setShouldRefreshOnClose(false);
      resetFlow();
    }
  }, [isOpen, resetFlow]);

  const changeView = (newView: 'initial' | 'survey' | 'feedback' | 'visaHelp' | 'completion' | 'keep-subscription' | 'reason' | 'discount-confirmation') => {
    if (isInitialRender) {
      setIsInitialRender(false);
    }
    if (
      (view === 'keep-subscription' && newView === 'survey') ||
      (view === 'survey' && newView === 'reason') ||
      (view === 'reason' && newView === 'feedback') ||
      (view === 'survey' && newView === 'keep-subscription')
    ) {
      setDirection(1);
    } else {
      setDirection(stepOrder[newView] > stepOrder[view] ? 1 : -1);
    }
    setView(newView);
  };

  const handleAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K]
  ) => {
    setSurveyData({
      [key]: cancellationData[key] === value ? null : value,
    });
  };

  // The first survey question (foundJobWithMigrateMate) is only required if the user HAS found a job.
  // Note: isSurveyComplete is replaced by isSurveyStepComplete from the SurveyStep component
  const isFeedbackComplete = (cancellationData.feedback || '').trim().length >= 25;
  const VALID_VISA_TYPES_RAW = [
    'H-1B', 'H-1B Cap Exempt', 'H-1B1', 'H-2A', 'H-2B', 'H-3',
    'L-1A', 'L-1B',
    'O-1', 'O-2',
    'P-1', 'P-2', 'P-3',
    'E-1', 'E-2', 'E-3', 'TN',
    'F-1', 'J-1', 'M-1', 'OPT', 'CPT', 'STEM OPT',
    'Q-1', 'R-1', 'CW-1', 'I',
    'EB-1', 'EB-2', 'EB-3', 'EB-4', 'EB-5'
  ];
  const normalizeVisa=(v:string)=>v.toLowerCase().replace(/[^a-z0-9]/g,'');
  const isVisaValid = VALID_VISA_TYPES_RAW.map(normalizeVisa).includes(normalizeVisa((cancellationData.visaType || '').trim()));
  const isVisaHelpComplete = cancellationData.providesLawyer !== null && (cancellationData.visaType || '').trim().length > 0 && isVisaValid;
  const continueDisabled =
    (view === 'survey' && !isSurveyStepComplete) ||
    (view === 'reason' && !isReasonStepComplete) ||
    (view === 'feedback' && !isFeedbackComplete) ||
    (view === 'visaHelp' && !isVisaHelpComplete);

  const resetAllInputs = () => {
    resetFlow();
    setView('initial');
    setIsInitialRender(true);
    setShowCompletionHighlight(false);
    setUserHasFoundJob(null);
    setShouldRefreshOnClose(false);
  };

  const handleContinue = () => {
    if (view === 'keep-subscription') {
      changeView('survey');
    } else if (view === 'survey') {
      if (variant === 'B') {
        changeView('reason');
      } else {
        changeView('feedback');
      }
    } else if (view === 'reason') {
      if (variant === 'B') {
        setShowCompletionHighlight(true);
        setTimeout(() => {
          setShouldRefreshOnClose(true);
          confirmCancellation(cancellationData);
          changeView('completion');
          setShowCompletionHighlight(false);
        }, 800);
      } else {
        changeView('feedback');
      }
    } else if (view === 'feedback') {
      changeView('visaHelp');
    } else if (view === 'visaHelp') {
      // Trigger a short visual highlight so the progress pill can turn green before leaving
      setShowCompletionHighlight(true);
      setTimeout(() => {
        setShouldRefreshOnClose(true);
        confirmCancellation(cancellationData);
        changeView('completion');
        setShowCompletionHighlight(false);
      }, 800); // 0.6s delay gives time for the pill animation
    }
  };

  const hasUnsavedData = () => {
    return view !== 'initial' && (
      cancellationData.reason ||
      cancellationData.reasonDetail ||
      cancellationData.feedback ||
      cancellationData.foundJobWithMigrateMate ||
      cancellationData.rolesAppliedThroughMigrateMate ||
      cancellationData.companiesEmailedDirectly ||
      cancellationData.companiesInterviewedWith ||
      cancellationData.providesLawyer !== undefined ||
      cancellationData.visaType
    );
  };

  const handleFinish = () => {
    const shouldRefresh = shouldRefreshOnClose;
    // Reset all inputs before closing - following web HCI best practices
    resetAllInputs();
    onClose({ shouldRefresh });
  };

  const handleModalClose = () => {
    // Only warn about lost progress if the user hasn't completed the flow yet
    const warnViews = ['initial', 'completion', 'discount-confirmation'];
    if (!warnViews.includes(view) && hasUnsavedData()) {
      toast.info('Progress not saved', {
        description: 'Your answers will be lost. You can restart the cancellation anytime from your profile.'
      });
    }
    const shouldRefresh = shouldRefreshOnClose;
    resetAllInputs();
    onClose({ shouldRefresh });
  };

  const handleAcceptOffer = async () => {
    try {
      await acceptDownsell();
      setShouldRefreshOnClose(true);
      setShowCompletionHighlight(true);
      setTimeout(() => {
        changeView('discount-confirmation');
        setShowCompletionHighlight(false);
      }, 800);
    } catch {
      // Error is already logged in the hook, no need to log again.
    }
  };



  const stepNumber =
    variant === 'B'
      ? view === 'keep-subscription'
        ? 1
        : view === 'survey'
          ? 2
          : view === 'reason'
            ? 3
            : null
      : view === 'survey'
        ? 1
        : view === 'feedback'
          ? 2
          : view === 'visaHelp'
            ? 3
            : null;
  const title = view === 'completion' ? "Subscription Cancelled" : "Subscription Cancellation";

  const handleBack = () => {
    if (view === 'survey') {
      if (variant === 'B') {
        if (userHasFoundJob) {
          // If they found a job, they skipped the downsell. Go back to the start.
          changeView('initial');
        } else {
          // Otherwise, they saw the downsell. Go back to it.
          changeView('keep-subscription');
        }
      } else {
        // Variant A always goes back to the start from the survey.
        changeView('initial');
      }
    } else if (view === 'keep-subscription') {
      changeView('initial');
    } else if (view === 'reason') {
      // Reset both local state and cancellation flow data when going back from reason step
      setCancellationReason(null);
      setSurveyData({ reason: undefined, reasonDetail: undefined });
      changeView('survey');
    } else if (view === 'feedback') {
      if (variant === 'B') {
        changeView('reason');
      } else {
        changeView('survey');
      }
    } else if (view === 'visaHelp') {
      changeView('feedback');
    } else if (view === 'discount-confirmation') {
      // Go back to the step where the offer was accepted
      if (variant === 'B') {
        if (cancellationReason) {
          changeView('reason');
        } else {
          changeView('survey');
        }
      } else {
        changeView('keep-subscription');
      }
    } else if (view === 'completion' && variant === 'B') {
      changeView('reason');
    } else {
      onBack();
    }
  };

  const isComplete = view === 'completion';

  // Determine CTA button classes for shared button
  const baseBtn = 'w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]';
  const buttonClasses = cn(
    baseBtn,
    view === 'keep-subscription'
      ? 'bg-[#white] text-[#62605c] border-2 border-[#e6e6e6] hover:bg-brand-primary-hover hover:text-white hover:border-brand-primary-hover hover:border-none'
      : continueDisabled
        ? 'bg-warm-gray-300 text-warm-gray-500 cursor-not-allowed'
        : isSurveyStepComplete
        ? 'bg-[var(--Theme-Danger)] text-white hover:bg-red-700'
        : 'bg-brand-primary text-white hover:bg-brand-primary-hover'
  );

  return (
    <ModalLayout
      isOpen={isOpen}
      onClose={handleModalClose}
      onBack={handleBack}
      title={title}
      stepNumber={stepNumber}
      view={view}
      isComplete={isComplete || showCompletionHighlight}
    >
      <div className='flex flex-row gap-5'>
        <div className='flex-1'>
          <AnimatePresence mode="popLayout" custom={{ direction, view, isInitialRender }}>
            <motion.div
              layout
              key={view}
              custom={{ direction, view, isInitialRender }}
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{
                type: 'tween',
                duration: 0.2,
                ease: 'easeOut',
              }}
            >
              {view === 'initial' && (
                <InitialStep onNext={(foundJob)=>{
                  setUserHasFoundJob(foundJob);
                  if (variant === 'B') {
                    if (foundJob) {
                      // If they have a job in variant B, skip the downsell and go to the survey.
                      changeView('survey');
                    } else {
                      // If they are still looking, show them the downsell offer.
                      changeView('keep-subscription');
                    }
                  } else {
                    // Variant A always goes to the survey.
                    changeView('survey');
                  }
                }} />
              )}
              {view === 'keep-subscription' && (
                <KeepSubscriptionStep
                  onAcceptOffer={handleAcceptOffer}
                  monthlyPrice={monthlyPrice}
                  isOfferDisabled={isOfferDisabled}
                />
              )}
              {view === 'survey' && (
                <SurveyStep
                  answers={cancellationData}
                  onAnswer={handleAnswer}
                  onAcceptOffer={handleAcceptOffer}
                  variant={variant}
                  onCompletionChange={setIsSurveyStepComplete}
                  monthlyPrice={monthlyPrice}
                  isOfferDisabled={isOfferDisabled}
                  userHasFoundJob={userHasFoundJob}
                />
              )}
              {view === 'reason' && variant === 'B' && (
                <ReasonStep
                  selectedReason={cancellationData.reason || null}
                  onReasonSelect={(reason, detail) => setSurveyData({ reason: reason ?? undefined, reasonDetail: detail })}
                  onAcceptOffer={handleAcceptOffer}
                  onCompletionChange={setIsReasonStepComplete}
                  monthlyPrice={monthlyPrice}
                  isOfferDisabled={isOfferDisabled}
                  userHasFoundJob={userHasFoundJob}
                />
              )}
              {view === 'feedback' && variant !== 'B' && (
                <FeedbackStep
                  feedback={cancellationData.feedback || ''}
                  setFeedback={(feedback) => setSurveyData({ feedback })}
                />
              )}
              {view === 'visaHelp' && variant !== 'B' && (
                <VisaHelpStep
                  providesLawyer={cancellationData.providesLawyer === undefined ? null : cancellationData.providesLawyer}
                  setProvidesLawyer={(val) => setSurveyData({ providesLawyer: val })}
                  visaType={cancellationData.visaType || ''}
                  setVisaType={(visaType) => setSurveyData({ visaType })}
                  foundJobWithMigrateMate={cancellationData.foundJobWithMigrateMate}
                />
              )}
              {view === 'discount-confirmation' && (
                <DiscountConfirmationStep userId={userId} />
              )}
              {view === 'completion' && (
                variant === 'B' ? (
                  <CompletionStepB onBackToJobs={handleFinish} currentPeriodEnd={cancellationData.currentPeriodEnd} />
                ) : (
                  <CompletionStep providesLawyer={cancellationData.providesLawyer || null} />
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <SharedImage />
      </div>

      {/* Shared Continue Button */}
      {view !== 'initial' && !(variant === 'B' && view === 'completion') && view !== 'discount-confirmation' && (
        <>
          {/* Desktop */}
          <div className="hidden sm:block w-full mt-4">
            <Button
              onClick={() => {
                if (view === 'completion') {
                  handleFinish();
                } else if (!(view === 'reason' && !isReasonStepComplete)) {
                  handleContinue();
                }
              }}
              disabled={continueDisabled && view !== 'reason'}
              className={buttonClasses}
            >
              {view === 'completion'
                ? 'Finish'
                : view === 'visaHelp'
                ? 'Complete cancellation'
                : view === 'keep-subscription'
                ? 'No thanks'
                : view === 'reason'
                ? 'Complete cancellation'
                : 'Continue'}
            </Button>
          </div>

          {/* Mobile (sticks to bottom) */}
          <div className="sm:hidden bg-white w-full mt-3">
            <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
              <Button
                onClick={() => {
                  if (view === 'completion') {
                    handleFinish();
                  } else if (!(view === 'reason' && !isReasonStepComplete)) {
                    handleContinue();
                  }
                }}
                disabled={continueDisabled && view !== 'reason'}
                className={buttonClasses}
              >
                {view === 'completion'
                  ? 'Finish'
                  : view === 'visaHelp'
                  ? 'Complete cancellation'
                  : view === 'keep-subscription'
                  ? 'No thanks'
                  : view === 'reason'
                  ? 'Complete cancellation'
                  : 'Continue'}
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Special button for discount confirmation */}
      {view === 'discount-confirmation' && (
        <>
          {/* Desktop */}
          <div className="hidden sm:block w-full mt-4">
            <Button
              onClick={() => {
                resetAllInputs();
                onClose();
              }}
              className="w-full h-10 rounded-lg bg-[#996eff] hover:bg-[#7b40fc] text-white text-[16px] font-semibold tracking-[-0.02em] leading-[100%]"
            >
              Land your dream role
            </Button>
          </div>

          {/* Mobile (sticks to bottom) */}
          <div className="sm:hidden bg-white w-full mt-3">
            <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
              <Button
                onClick={() => {
                  resetAllInputs();
                  onClose();
                }}
                className="w-full h-10 rounded-lg bg-[#996eff] hover:bg-[#7b40fc] text-white text-[16px] font-semibold tracking-[-0.02em] leading-[100%]"
              >
                Land your dream role
              </Button>
            </div>
          </div>
        </>
      )}
    </ModalLayout>
  );
};

export default CancellationSurveyModal; 