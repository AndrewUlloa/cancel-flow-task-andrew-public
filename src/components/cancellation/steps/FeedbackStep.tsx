import React from 'react';
import { cn } from '@/lib/utils';

interface FeedbackStepProps {
  feedback: string;
  setFeedback: (value: string) => void;
}

const FeedbackStep: React.FC<FeedbackStepProps> = ({ feedback, setFeedback }) => {
  // Calculate character count excluding leading/trailing spaces
  const charCount = feedback.trim().length;
  const isComplete = charCount >= 25;
  const progress = Math.min((charCount / 25) * 100, 100);

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Form Section */}
      <div className="flex-1 space-y-5 min-w-0" >
        <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] tracking-[-0.03em] leading-[36px]">
          What&apos;s one thing you wish we could&apos;ve helped you with?{'\u00A0'}
        </h1>
        <p className="text-[14px] text-[#41403d] max-w-[395px] tracking-[-0.8px]">
          We&apos;re always looking to improve, your thoughts can help Migrate Mate more useful for others.{'\u00A0'}*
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
            aria-describedby="feedback-counter"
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

        {/* Enhanced Character counter with progress visualization */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
              <div 
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 ease-out",
                  isComplete ? "bg-[#4ABF71]" : "bg-[#8952fc]"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div 
            id="feedback-counter"
            className={cn(
              'ml-3 text-[12px] select-none transition-colors duration-200',
              charCount === 0 ? 'text-gray-400' :
              charCount < 10 ? 'text-gray-500' :
              charCount < 25 ? 'text-[#8952fc]' : 'text-[#4ABF71]'
            )}
            aria-live="polite"
          >
            {charCount < 25 ? (
              <span>{charCount}/25 characters</span>
            ) : (
              <span>✓ {charCount} characters</span>
            )}
          </div>
        </div>

      </div>

      {/* Right Image */}
      
    </div>
  );
};

export default FeedbackStep;
