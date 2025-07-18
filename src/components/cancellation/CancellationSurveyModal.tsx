import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ModalLayout from './layouts/ModalLayout';
import InitialStep from './steps/InitialStep';
import SurveyStep from './steps/SurveyStep';
import FeedbackStep from './steps/FeedbackStep';
import SharedImage from './SharedImage';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface SurveyAnswers {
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

const stepVariants = {
  hidden: (custom: any) => ({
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
  survey: 1,
  feedback: 2,
};

const imageHeights = {
  initial: 'h-[512px]',
  survey: 'h-[512px]',
  feedback: 'h-[417px]',
}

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
  const [view, setView] = useState<'initial' | 'survey' | 'feedback'>('initial');
  const [direction, setDirection] = useState(1);
  const [isInitialRender, setIsInitialRender] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setView('initial');
      setAnswers({
        foundJobWithMigrateMate: null,
        rolesAppliedThroughMigrateMate: null,
        companiesEmailedDirectly: null,
        companiesInterviewedWith: null
      });
      setIsInitialRender(true);
    }
  }, [isOpen]);

  const changeView = (newView: 'initial' | 'survey' | 'feedback') => {
    if (isInitialRender) {
      setIsInitialRender(false);
    }
    setDirection(stepOrder[newView] > stepOrder[view] ? 1 : -1);
    setView(newView);
  };

  const handleAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K]
  ) => {
    setAnswers(prev => ({
      ...prev,
      [key]: prev[key] === value ? null : value
    }));
  };

  const isSurveyComplete = Object.values(answers).every(answer => answer !== null);
  const isFeedbackComplete = feedback.length >= 25;
  const continueDisabled = (view === 'survey' && !isSurveyComplete) || (view === 'feedback' && !isFeedbackComplete);

  const handleContinue = () => {
    if (view === 'survey') {
      changeView('feedback');
    } else if (view === 'feedback') {
      onContinue(answers);
    }
  };

  const stepNumber = view === 'survey' ? 1 : view === 'feedback' ? 2 : null;
  const title = "Subscription Cancellation";

  const handleBack = () => {
    if (view === 'survey') {
      changeView('initial');
    } else if (view === 'feedback') {
      changeView('survey');
    } else {
      onBack();
    }
  };

  return (
    <ModalLayout
      isOpen={isOpen}
      onClose={onClose}
      onBack={handleBack}
      title={title}
      stepNumber={stepNumber}
      view={view}
      isInitialRender={isInitialRender}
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
                <InitialStep onNext={() => changeView('survey')} />
              )}
              {view === 'survey' && (
                <SurveyStep
                  answers={answers}
                  onAnswer={handleAnswer}
                />
              )}
              {view === 'feedback' && (
                <FeedbackStep
                  feedback={feedback}
                  setFeedback={setFeedback}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <SharedImage heightClass={imageHeights[view]} />
      </div>

      {/* Shared Continue Button - appears for survey & feedback views */}
      {view !== 'initial' && (
        <>
          {/* Desktop */}
          <div className="hidden sm:block w-full mt-4">
            <Button
              onClick={handleContinue}
              disabled={continueDisabled}
              className={cn(
                'w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]',
                continueDisabled
                  ? 'bg-[#e6e6e6] text-[#b5b3af] cursor-not-allowed'
                  : 'bg-[#8952fc] text-white hover:bg-[#7c3aed]'
              )}
            >
              Continue
            </Button>
          </div>

          {/* Mobile (sticks to bottom) */}
          <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full mt-3">
            <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
              <Button
                onClick={handleContinue}
                disabled={continueDisabled}
                className={cn(
                  'w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%]',
                  continueDisabled
                    ? 'bg-[#e6e6e6] text-[#b5b3af] cursor-not-allowed'
                    : 'bg-[#8952fc] text-white hover:bg-[#7c3aed]'
                )}
              >
                Continue
              </Button>
            </div>
          </div>
        </>
      )}
    </ModalLayout>
  );
};

export default CancellationSurveyModal; 