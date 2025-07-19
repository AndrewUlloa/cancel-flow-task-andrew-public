import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ModalLayout from './layouts/ModalLayout';
import InitialStep from './steps/InitialStep';
import SurveyStep from './steps/SurveyStep';
import FeedbackStep from './steps/FeedbackStep';
import VisaHelpStep from './steps/VisaHelpStep';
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
  survey: 1,
  feedback: 2,
  visaHelp: 3,
};

const imageHeights = {
  initial: 'h-[512px]',
  survey: 'h-[512px]',
  feedback: 'h-[417px]',
  visaHelp: 'h-[512px]',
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
  const [view, setView] = useState<'initial' | 'survey' | 'feedback' | 'visaHelp'>('initial');
  const [direction, setDirection] = useState(1);
  const [isInitialRender, setIsInitialRender] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [providesLawyer, setProvidesLawyer] = useState<boolean | null>(null);
  const [visaType, setVisaType] = useState('');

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
      setProvidesLawyer(null);
    }
  }, [isOpen]);

  const changeView = (newView: 'initial' | 'survey' | 'feedback' | 'visaHelp') => {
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
  const isVisaValid = VALID_VISA_TYPES_RAW.map(normalizeVisa).includes(normalizeVisa(visaType.trim()));
  const isVisaHelpComplete = providesLawyer !== null && visaType.trim().length > 0 && isVisaValid;
  const continueDisabled =
    (view === 'survey' && !isSurveyComplete) ||
    (view === 'feedback' && !isFeedbackComplete) ||
    (view === 'visaHelp' && !isVisaHelpComplete);

  const handleContinue = () => {
    if (view === 'survey') {
      changeView('feedback');
    } else if (view === 'feedback') {
      changeView('visaHelp');
    } else if (view === 'visaHelp') {
      onContinue(answers);
    }
  };

  const stepNumber = view === 'survey' ? 1 : view === 'feedback' ? 2 : view === 'visaHelp' ? 3 : null;
  const title = "Subscription Cancellation";

  const handleBack = () => {
    if (view === 'survey') {
      changeView('initial');
    } else if (view === 'feedback') {
      changeView('survey');
    } else if (view === 'visaHelp') {
      changeView('feedback');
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
              {view === 'visaHelp' && (
                <VisaHelpStep
                  providesLawyer={providesLawyer}
                  setProvidesLawyer={val => setProvidesLawyer(val)}
                  visaType={visaType}
                  setVisaType={setVisaType}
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
              {view === 'visaHelp' ? 'Complete cancellation' : 'Continue'}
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
                {view === 'visaHelp' ? 'Complete cancellation' : 'Continue'}
              </Button>
            </div>
          </div>
        </>
      )}
    </ModalLayout>
  );
};

export default CancellationSurveyModal; 