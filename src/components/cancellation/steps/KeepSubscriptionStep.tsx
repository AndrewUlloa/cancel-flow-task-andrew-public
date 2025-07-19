import React from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';

interface KeepSubscriptionStepProps {
  onAcceptOffer: () => void;
}

const KeepSubscriptionStep: React.FC<KeepSubscriptionStepProps> = ({ onAcceptOffer }) => {
  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Mobile Hero Image */}
      <div className="w-full sm:hidden">
        <div className="relative w-full h-[122px] rounded-lg overflow-hidden">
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
        </div>
      </div>

      {/* Text Section */}
      <div className="w-full min-w-0 space-y-5">
        <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
          We built this to help you land the job, this makes it a little easier.
        </h1>
        <h2 className="text-[22px] sm:text-[24px] font-semibold text-[#62605c] leading-normal sm:leading-[36px] tracking-[-0.03em] sm:tracking-[-1.2px]">
          We’ve been there and we’re here to help you.
        </h2>

        {/* Offer Card */}
        <div className="bg-[#ebe1fe] relative rounded-xl p-3 space-y-4 border border-[#9a6fff]">
          <div className="text-center">
            <h3 className="text-[28px] font-semibold text-[#41403d] tracking-[-1.4px]">
              Here’s <span className="underline">50% off</span> until you find a job.
            </h3>
            <div className="flex items-end justify-center gap-2.5">
              <p className="text-[24px] font-semibold text-[#9a6fff] tracking-[-1.2px]">
                $12.50<span className="text-[20px]">/month</span>
              </p>
              <p className="text-[16px] text-[#62605c] tracking-[-0.8px] line-through">
                $25 /month
              </p>
            </div>
          </div>
          <div className="space-y-1">
            <Button
              variant="primary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] bg-[#4abf71] hover:bg-green-600"
              onClick={onAcceptOffer}
            >
              Get 50% off
            </Button>
            <p className="text-xs text-center text-[#62605c] italic tracking-[-0.6px]">
              You won't be charged until your next billing date.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#e6e6e6]" />
      </div>
    </div>
  );
};

export default KeepSubscriptionStep; 