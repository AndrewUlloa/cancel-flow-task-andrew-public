import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

interface ModalLayoutProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  title: string;
  stepNumber: number | null;
  children: ReactNode;
  view: 'initial' | 'survey' | 'feedback';
  isInitialRender?: boolean;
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

const backdropVariants = {
  hidden: { opacity: 0, backdropFilter: 'blur(0px)' },
  visible: { opacity: 1, backdropFilter: 'blur(12px)' }
};

const modalContentVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 }
};

const ModalLayout: React.FC<ModalLayoutProps> = ({
  isOpen,
  onClose,
  onBack,
  title,
  stepNumber,
  children,
  view,
  isInitialRender,
}) => {
  const isInitial = view === 'initial' && isInitialRender;
  const duration = isInitial ? 0.3 : 0.4;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className={cn(modalVariants({ isOpen }))} onClick={onClose}>
          <motion.div
            className='absolute inset-0 bg-black/50'
            variants={backdropVariants}
            initial='hidden'
            animate='visible'
            exit='hidden'
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />

          <motion.div
            className={cn(
              'relative bg-white shadow-[0px_0px_20px_0px_rgba(0,0,0,0.25)] w-full max-h-[100vh] overflow-hidden',
              'sm:rounded-[20px] sm:max-w-[1000px]',
              'rounded-[16px] max-w-[320px] mx-auto'
            )}
            layout
            variants={modalContentVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
            transition={{ duration: 0.4, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className='relative flex items-center justify-center px-0 py-[18px] h-[60px] border-b border-[#e6e6e6]'>
              <AnimatePresence>
                {view !== 'initial' && onBack && (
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
                <motion.h2 layout="position" className='text-[14px] font-semibold text-[#41403d]'>
                  {title}
                </motion.h2>
                <AnimatePresence>
                  {stepNumber !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration, ease: 'easeOut' }}
                      className='flex items-center gap-3 pt-1'
                    >
                      <div className='flex items-center gap-1'>
                        <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 1 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                        <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 2 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                        <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 3 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                      </div>
                      <span className='text-[12px] text-[#62605c] tracking-[-0.28px]'>
                        {`Step ${stepNumber} of 3`}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Desktop Header */}
              <div className='hidden sm:flex w-full items-center justify-center'>
                <h2 className='text-[16px] font-semibold text-[#41403d]'>{title}</h2>
                <div className='absolute right-16'>
                  <AnimatePresence>
                    {stepNumber !== null && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration, ease: 'easeOut', delay: 0.1 }}
                        className='flex items-center gap-3'
                      >
                        <div className='flex items-center gap-1'>
                          <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 1 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                          <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 2 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                          <div className={cn('w-6 h-2 rounded-[50px]', stepNumber >= 3 ? 'bg-[#b5b3af]' : 'bg-[#e6e6e6]')} />
                        </div>
                        <span className='text-[14px] text-[#62605c] tracking-[-0.28px]'>
                          {`Step ${stepNumber} of 3`}
                        </span>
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

            {/* Content */}
            <div className='p-3 sm:p-5'>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ModalLayout;
