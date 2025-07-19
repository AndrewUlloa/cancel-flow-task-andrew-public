import React from 'react';
import SharedImage from '../SharedImage';
import { motion } from 'framer-motion';

const DiscountConfirmationStep: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5"
    >
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-3 sm:space-y-5">
        {/* Form Content */}
        <div className="space-y-4 sm:space-y-5">
          {/* Message */}
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[47px] tracking-[-0.03em]">
            Great choice, mate! <br /> <span className="text-[32px]">You&apos;re still on the path to your dream role.</span> <span className="text-[32px] text-[#996eff]">Let&apos;s make it happen together!</span>
            </h2>
            
            {/* Plan Details */}
            <div className="text-[16px] font-semibold text-[#62605c] tracking-[-0.05em] leading-[19px] space-y-2">
              <p>You&apos;ve got XX days left on your current plan. Starting from XX date, your monthly payment will be $12.50.</p>
            </div>
          </div>

          <p className="text-xs text-center text-[#62605c] italic tracking-[-0.6px]">
            You won&apos;t be charged until your next billing date.
          </p>
        </div>

        {/* Desktop Divider */}
        <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />
      </div>

      {/* Desktop Right Image */}
      <SharedImage />
    </motion.div>
  );
};

export default DiscountConfirmationStep;
