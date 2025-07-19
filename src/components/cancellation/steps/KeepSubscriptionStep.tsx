import React from 'react';
import Button from '@/components/ui/Button';

interface KeepSubscriptionStepProps {
  onAcceptOffer: () => void;
  monthlyPrice: number; // Price in cents
  isOfferDisabled: boolean;
}

const KeepSubscriptionStep: React.FC<KeepSubscriptionStepProps> = ({ onAcceptOffer, monthlyPrice, isOfferDisabled }) => {
  const originalPrice = monthlyPrice / 100;
  const discountedPrice = originalPrice / 2;

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-5">
      {/* Text Section */}
      <div className="w-full min-w-0 space-y-4">
        <h1 className="text-[24px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-1.2px]">
          We built this to help you land the job, this makes it a little easier.
        </h1>
        {/* Subheading only displayed on desktop for better focus on offer card on mobile */}
        <h2 className="hidden sm:block text-[24px] font-semibold text-[#62605c] leading-[36px] tracking-[-1.2px]">
          We’ve been there and we’re here to help you.
        </h2>

        {/* Offer Card */}
        <div className="bg-[#ebe1fe] relative rounded-xl p-3 space-y-4 border border-[#9a6fff]">
          <div className="flex flex-col items-center justify-center gap-2">
            <h3 className="text-center text-[28px] font-semibold text-[#41403d] tracking-[-1.4px]">
              Here’s <span className="underline">50% off</span> until you find a job.
            </h3>
            <div className="flex items-center justify-center gap-1">
              <p className="text-[24px] font-semibold text-[#9a6fff] tracking-[-1.2px]">
                ${discountedPrice.toFixed(2)}<span className="text-[20px]">/month</span>
              </p>
              <p className="text-[16px] text-[#62605c] tracking-[-0.8px] line-through font-normal">
                ${originalPrice} /month
              </p>
            </div>
          </div>
          <div className="space-y-1">
            <Button
              variant="primary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] bg-[#4abf71] hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              onClick={onAcceptOffer}
              disabled={isOfferDisabled}
            >
              Get 50% off
            </Button>
            {isOfferDisabled ? (
              <p className="text-xs text-center text-gray-500 italic tracking-[-0.6px]">
                You have already claimed this offer in the current billing period.
              </p>
            ) : (
              <p className="text-xs text-center text-[#62605c] italic tracking-[-0.6px]">
                You won&apos;t be charged until your next billing date.
              </p>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#e6e6e6]" />
      </div>
    </div>
  );
};

export default KeepSubscriptionStep; 