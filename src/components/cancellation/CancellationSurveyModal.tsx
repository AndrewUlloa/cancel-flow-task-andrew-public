import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ModalLayout from './layouts/ModalLayout';
import InitialStep from './steps/InitialStep';
import SurveyStep from './steps/SurveyStep';
import FeedbackStep from './steps/FeedbackStep';
import SharedImage from './SharedImage';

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
  hidden: (custom: { direction: number; view: string; isInitialRender: boolean }) => {
    if (custom.view === 'initial' && custom.isInitialRender) {
      return { opacity: 0, y: 50 };
    }
    return {
      opacity: 0,
      x: custom.direction > 0 ? 50 : -50,
    };
  },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
  },
  exit: (custom: { direction: number; }) => ({
    opacity: 0,
    x: custom.direction > 0 ? -50 : 50,
  }),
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
                duration: isInitialRender && view === 'initial' ? 0.3 : 0.4,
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
                  onNext={() => changeView('feedback')}
                />
              )}
              {view === 'feedback' && (
                <FeedbackStep
                  onContinue={() => onContinue(answers)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <SharedImage heightClass={imageHeights[view]} />
      </div>
    </ModalLayout>
  );
};

export default CancellationSurveyModal; 