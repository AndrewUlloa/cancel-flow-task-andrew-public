import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// New SVG Progress Pill Component
const ProgressPill = ({ status }: { status: 'completed' | 'current' | 'pending' }) => {
  const colors = {
    pending: '#e6e6e6',
    current: '#b5b3af',
    completed: '#4ABF71',
  };

  return (
    <svg width="24" height="8" viewBox="0 0 24 8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="8" rx="4" fill="#e6e6e6" />
      <motion.rect
        height="8"
        rx="4"
        animate={{
          width: status === 'pending' ? 0 : '100%',
          fill: colors[status],
        }}
        transition={{ duration: 0.3, ease: 'linear' }}
      />
    </svg>
  );
};

const getPillStatus = (
  pillIndex: number,
  currentStep: number | null,
  isComplete: boolean
): 'completed' | 'current' | 'pending' => {
  if (isComplete) return 'completed';
  if (!currentStep) return 'pending';
  if (currentStep > pillIndex) return 'completed';
  if (currentStep === pillIndex) return 'current';
  return 'pending';
};


interface ModalLayoutProps {
  isOpen: boolean;
  onClose: (options?: { shouldRefresh?: boolean }) => void;
  onBack?: () => void;
  title: string;
  stepNumber: number | null;
  children: ReactNode;
  view: 'initial' | 'survey' | 'feedback' | 'visaHelp' | 'completion' | 'keep-subscription' | 'reason' | 'discount-confirmation';
  isComplete?: boolean;
}

const modalVariants = cva(
  'fixed inset-0 z-50 flex items-center justify-center min-h-screen w-screen p-4',
  {
    variants: {
      isOpen: {
        true: 'pointer-events-auto',
        false: 'pointer-events-none'
      }
    }
  }
);

const backdropVariants = {
  hidden: { opacity: 0, backdropFilter: 'blur(0px)' },
  visible: { opacity: 1, backdropFilter: 'blur(12px)' }
};

// Layer 1 – Modal container animation (matches the provided spec)
const modalContentVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 }, // start slightly lower & smaller
  visible: { opacity: 1, scale: 1, y: 0 },    // settle into place
  exit: { opacity: 0, scale: 0.95, y: 10 },    // mirror enter on exit
};

// Layer 2 – Inner content animation (staggered after container)
const innerContentVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 5 },
};

const ModalLayout: React.FC<ModalLayoutProps> = ({
  isOpen,
  onClose,
  onBack,
  title,
  stepNumber,
  children,
  view,
  isComplete = false,
}) => {
  const duration = 0.2;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={cn(modalVariants({ isOpen }))}
          onClick={() => onClose()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <motion.div
            className='absolute inset-0 bg-black/50'
            variants={backdropVariants}
            initial='hidden'
            animate='visible'
            exit='hidden'
            transition={{ duration: 0.2, ease: 'easeOut' }}
          />

          <motion.div
            className={cn(
              'relative bg-white shadow-[0px_0px_20px_0px_rgba(0,0,0,0.25)] w-full max-h-[100vh] overflow-hidden',
              'sm:rounded-[20px] sm:max-w-[1000px]',
              'rounded-[16px] mx-auto'
            )}
            layout
            variants={modalContentVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className='relative flex items-center justify-center px-0 py-[18px] h-[60px] border-b border-[#e6e6e6]'>
              <AnimatePresence>
                {view !== 'initial' && !isComplete && onBack && view !== 'discount-confirmation' && (
                  <motion.button
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration, ease: 'easeOut' }}
                    onClick={onBack}
                    className='absolute left-5 flex items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors'
                  >
                    <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M15 19l-7-7 7-7' />
                    </svg>
                    <span className='text-[16px] font-semibold hidden sm:inline'>Back</span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Mobile Header */}
              <motion.div
                layout
                transition={{ duration, ease: 'easeOut' }}
                className='flex flex-col items-center sm:hidden'
              >
                <div className='relative'>
                  <AnimatePresence mode="wait"> {/* This is the animation for the header */}
                    <motion.h2 
                      key={view === 'discount-confirmation' ? 'subscription-continued' : 'subscription-cancellation'}
                      layout="position" 
                      className='text-[14px] font-semibold text-[#41403d]'
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >
                      {view === 'discount-confirmation' ? 'Subscription Continued' : title}
                    </motion.h2>
                  </AnimatePresence>
                </div>
                <AnimatePresence>
                  {stepNumber !== null && view !== 'discount-confirmation' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration, ease: 'easeOut' }}
                      className='flex items-center gap-3 pt-1'
                    >
                      <div className='flex items-center gap-1'>
                        <ProgressPill status={getPillStatus(1, stepNumber, isComplete)} />
                        <ProgressPill status={getPillStatus(2, stepNumber, isComplete)} />
                        <ProgressPill status={getPillStatus(3, stepNumber, isComplete)} />
                      </div>
                      <AnimatePresence mode="wait" initial={false}>
                        {isComplete ? (
                          <motion.span
                            key="completed-mobile"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration }}
                            className='text-[12px] text-[#62605c] tracking-[-0.28px]'
                          >
                            Completed
                          </motion.span>
                        ) : (
                          <motion.span
                            key="step-mobile"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration }}
                            className='text-[12px] text-[#62605c] tracking-[-0.28px]'
                          >
                            {`Step ${stepNumber} of 3`}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Desktop Header */}
              <div className='hidden sm:flex w-full items-center justify-center'>
                <div className='relative'>
                  <AnimatePresence mode="wait">
                    <motion.h2 
                      key={view === 'discount-confirmation' ? 'subscription-continued' : 'subscription-cancellation'}
                      className='text-[16px] font-semibold text-[#41403d]'
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >
                      {view === 'discount-confirmation' ? 'Subscription Continued' : title}
                    </motion.h2>
                  </AnimatePresence>
                </div>
                <div className='absolute right-16'>
                  <AnimatePresence>
                    {stepNumber !== null && view !== 'discount-confirmation' && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration, ease: 'easeOut', delay: 0.1 }}
                        className='flex items-center gap-3'
                      >
                        <div className='flex items-center gap-1'>
                          <ProgressPill status={getPillStatus(1, stepNumber, isComplete)} />
                          <ProgressPill status={getPillStatus(2, stepNumber, isComplete)} />
                          <ProgressPill status={getPillStatus(3, stepNumber, isComplete)} />
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                          {isComplete ? (
                            <motion.span
                              key="completed-desktop"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration }}
                              className='text-[14px] text-[#62605c] tracking-[-0.28px]'
                            >
                              Completed
                            </motion.span>
                          ) : (
                            <motion.span
                              key="step-desktop"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration }}
                              className='text-[14px] text-[#62605c] tracking-[-0.28px]'
                            >
                              {`Step ${stepNumber} of 3`}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <button
                onClick={() => onClose()}
                aria-label='Close modal'
                className='absolute right-5 w-6 h-6 text-[#62605c] hover:text-[#41403d] transition-colors'
              >
                <svg fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                </svg>
              </button>
            </div>

            {/* Content – staggered after container */}
            <motion.div
              className='p-3 sm:p-5'
              variants={innerContentVariants}
              initial='hidden'
              animate='visible'
              exit='exit'
              transition={{ duration: 0.12, ease: 'easeOut', delay: 0.06 }}
            >
              {children}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModalLayout;
