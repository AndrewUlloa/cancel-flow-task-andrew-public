import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';

// Portal ID Generator
const createPortalId = (component: string, identifier: string | number) => 
  `portal-${component}-${identifier}`;

interface InitialStepProps {
  /**
   * Callback executed when the user selects an option.
   * @param foundJob Whether the user has already found a job (true = Yes, false = No)
   */
  onNext: (foundJob: boolean) => void;
}

const InitialStep: React.FC<InitialStepProps> = ({ onNext }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, staggerChildren: 0.1 }}
    >
      <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
        {/* Mobile Hero Image */}
        <div className="w-full sm:hidden">
          <motion.div 
            className="relative w-full h-[122px] rounded-lg overflow-hidden"
            layoutId={createPortalId('hero-image', 'mobile')}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            whileHover={{ scale: 1.02 }}
          >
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
          </motion.div>
        </div>

        {/* Text Section */}
        <motion.div
          className="w-full min-w-0 space-y-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.h1 
            className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]"
            layoutId={createPortalId('main-heading', 'greeting')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            Hey mate,<br /> Quick one before you go.
          </motion.h1>
          
          <motion.h2 
            className="text-[22px] sm:text-[36px] italic font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]"
            layoutId={createPortalId('question-heading', 'job-found')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            Have you found a job yet?
          </motion.h2>
          
          <motion.p 
            className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.8px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.5 }}
          >
            Whatever your answer, we just want to help you take the next step. With visa support, or by hearing how we can do better.
          </motion.p>
          
          {/* CTAs for desktop/tablet */}
          <motion.div 
            className="hidden sm:flex flex-col gap-2 w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6, staggerChildren: 0.1 }}
          >
            <Button
              variant="secondary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
              onClick={() => onNext(true)}
              portalId={createPortalId('action-button', 'yes-desktop')}
              animationType="bounce"
            >
              Yes, I've found a job
            </Button>
            <Button
              variant="secondary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
              onClick={() => onNext(false)}
              portalId={createPortalId('action-button', 'no-desktop')}
              animationType="bounce"
            >
              Not yet – I'm still looking
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Mobile bottom CTA container */}
      <motion.div 
        className="sm:hidden bg-white w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
      >
        <motion.div 
          className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full"
          transition={{ staggerChildren: 0.1 }}
        >
          <Button
            variant="secondary"
            className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
            onClick={() => onNext(true)}
            portalId={createPortalId('action-button', 'yes-mobile')}
            animationType="bounce"
          >
            Yes, I've found a job
          </Button>
          <Button
            variant="secondary"
            className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
            onClick={() => onNext(false)}
            portalId={createPortalId('action-button', 'no-mobile')}
            animationType="bounce"
          >
            Not yet – I'm still looking
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default InitialStep;
