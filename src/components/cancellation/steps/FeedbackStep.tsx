import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface FeedbackStepProps {
  onContinue: () => void;
  onBack: () => void;
}

const FeedbackStep: React.FC<FeedbackStepProps> = ({ onContinue, onBack }) => {
  const [feedback, setFeedback] = useState('');

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Form Section */}
      <div className="flex-1 space-y-5 min-w-0" >
        <button
          onClick={onBack}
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

        {/* Desktop continue */}
        <div className="hidden sm:block w-full">
          <Button
            onClick={onContinue}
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
      </div>

      {/* Mobile bottom CTA */}
      <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full mt-3">
        <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
          <Button
            onClick={onContinue}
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
      </div>

      {/* Right Image */}
      
    </div>
  );
};

export default FeedbackStep;
