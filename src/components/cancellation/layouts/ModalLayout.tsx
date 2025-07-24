import React, { ReactNode } from 'react';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// Portal 2.0-style Animation Configurations
const PortalAnimations = {
  spring: {
    type: "spring" as const,
    damping: 20,
    stiffness: 300,
    mass: 0.8,
  },
  smooth: {
    type: "tween" as const,
    duration: 0.4,
    ease: [0.25, 0.1, 0.25, 1] as const,
  },
  bounce: {
    type: "spring" as const,
    damping: 12,
    stiffness: 400,
    mass: 0.5,
  },
  gentle: {
    type: "spring" as const,
    damping: 25,
    stiffness: 200,
    mass: 1,
  },
} as const;

// Portal Transition Config
interface PortalTransitionConfig {
  animation: keyof typeof PortalAnimations;
  stagger?: number;
  borderRadius?: {
    from?: number;
    to?: number;
  };
}

// Portal Corner Morphing Utility
const createCornerMorphing = (fromRadius: number, toRadius: number) => ({
  borderRadius: fromRadius,
});

// Portal ID Generator for consistent layoutId naming
const createPortalId = (component: string, identifier: string | number) => 
  `portal-${component}-${identifier}`;

// Portal 2.0-style Progress Pill Component with shared element transitions
const ProgressPill = ({ 
  status, 
  pillIndex 
}: { 
  status: 'completed' | 'current' | 'pending';
  pillIndex: number;
}) => {
  const colors = {
    pending: '#e6e6e6',
    current: '#b5b3af',
    completed: '#4ABF71',
  };

  const pillId = createPortalId('progress-pill', pillIndex);

  return (
    <motion.svg 
      width="24" 
      height="8" 
      viewBox="0 0 24 8" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      layoutId={pillId}
      transition={PortalAnimations.spring}
    >
      <motion.rect 
        width="24" 
        height="8" 
        rx="4" 
        fill="#e6e6e6"
        layoutId={`${pillId}-background`}
      />
      <motion.rect
        height="8"
        rx="4"
        layoutId={`${pillId}-progress`}
        animate={{
          width: status === 'pending' ? 0 : '100%',
          fill: colors[status],
        }}
        transition={PortalAnimations.smooth}
      />
    </motion.svg>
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
  onClose: () => void;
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
          onClick={onClose}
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
            layoutId={createPortalId('modal-container', view)}
            variants={modalContentVariants}
            initial='hidden'
            animate={{ 
              ...modalContentVariants.visible,
              borderRadius: view === 'completion' ? 24 : view === 'initial' ? 16 : 20 
            }}
            exit='exit'
            transition={PortalAnimations.spring}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className='relative flex items-center justify-center px-0 py-[18px] h-[60px] border-b border-[#e6e6e6]'>
              <AnimatePresence>
                {view !== 'initial' && !isComplete && onBack && view !== 'discount-confirmation' && (
                  <motion.button
                    layoutId={createPortalId('back-button', 'navigation')}
                    initial={{ opacity: 0, x: -20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.9 }}
                    transition={PortalAnimations.bounce}
                    onClick={onBack}
                    className='absolute left-5 flex items-center gap-2 text-[#62605c] hover:text-[#41403d] transition-colors'
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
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
                  <AnimatePresence mode="wait">
                    <motion.h2 
                      key={view === 'discount-confirmation' ? 'subscription-continued' : 'subscription-cancellation'}
                      layoutId={createPortalId('header-title', view === 'discount-confirmation' ? 'continued' : 'cancellation')}
                      className='text-[14px] font-semibold text-[#41403d]'
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={PortalAnimations.gentle}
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
                        <ProgressPill status={getPillStatus(1, stepNumber, isComplete)} pillIndex={1} />
                        <ProgressPill status={getPillStatus(2, stepNumber, isComplete)} pillIndex={2} />
                        <ProgressPill status={getPillStatus(3, stepNumber, isComplete)} pillIndex={3} />
                      </div>
                                              <AnimatePresence mode="wait" initial={false}>
                          {isComplete ? (
                            <motion.span
                              key="completed-mobile"
                              layoutId={createPortalId('step-text-mobile', 'completed')}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 1.1 }}
                              transition={PortalAnimations.gentle}
                              className='text-[12px] text-[#62605c] tracking-[-0.28px]'
                            >
                              Completed
                            </motion.span>
                          ) : (
                            <motion.span
                              key="step-mobile"
                              layoutId={createPortalId('step-text-mobile', stepNumber || 0)}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              transition={PortalAnimations.smooth}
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
                      layoutId={createPortalId('header-title-desktop', view === 'discount-confirmation' ? 'continued' : 'cancellation')}
                      className='text-[16px] font-semibold text-[#41403d]'
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={PortalAnimations.gentle}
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
                          <ProgressPill status={getPillStatus(1, stepNumber, isComplete)} pillIndex={1} />
                          <ProgressPill status={getPillStatus(2, stepNumber, isComplete)} pillIndex={2} />
                          <ProgressPill status={getPillStatus(3, stepNumber, isComplete)} pillIndex={3} />
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                          {isComplete ? (
                            <motion.span
                              key="completed-desktop"
                              layoutId={createPortalId('step-text-desktop', 'completed')}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 1.1 }}
                              transition={PortalAnimations.gentle}
                              className='text-[14px] text-[#62605c] tracking-[-0.28px]'
                            >
                              Completed
                            </motion.span>
                          ) : (
                            <motion.span
                              key="step-desktop"
                              layoutId={createPortalId('step-text-desktop', stepNumber || 0)}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              transition={PortalAnimations.smooth}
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
                onClick={onClose}
                aria-label='Close modal'
                className='absolute right-5 w-6 h-6 text-[#62605c] hover:text-[#41403d] transition-colors'
              >
                <svg fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                </svg>
              </button>
            </div>

            {/* Content – Portal 2.0-style staggered transitions */}
            <motion.div
              className='p-3 sm:p-5'
              layoutId={createPortalId('content-area', view)}
              variants={innerContentVariants}
              initial='hidden'
              animate='visible'
              exit='exit'
              transition={{
                ...PortalAnimations.gentle,
                staggerChildren: 0.1,
                delayChildren: 0.2,
              }}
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
