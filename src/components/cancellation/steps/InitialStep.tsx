import React from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';

interface InitialStepProps {
  /**
   * Callback executed when the user selects an option.
   * @param foundJob Whether the user has already found a job (true = Yes, false = No)
   */
  onNext: (foundJob: boolean) => void;
}

const InitialStep: React.FC<InitialStepProps> = ({ onNext }) => {
  return (
    <>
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
        <div
          className="w-full min-w-0 space-y-5"
          
        >
          <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
            Hey mate,<br /> Quick one before you go.
          </h1>
          <h2 className="text-[22px] sm:text-[36px] italic font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-0.03em]">
            Have you found a job yet?
          </h2>
          <p className="text-[12px] sm:text-[16px] font-semibold text-[#62605c] tracking-[-0.8px]">
            Whatever your answer, we just want to help you take the next step. With visa support, or by hearing how we can do better.
          </p>
          {/* CTAs for desktop/tablet */}
          <div className="hidden sm:flex flex-col gap-2 w-full">
            <Button
              variant="secondary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
              onClick={() => onNext(true)}
            >
              Yes, I’ve found a job
            </Button>
            <Button
              variant="secondary"
              className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
              onClick={() => onNext(false)}
            >
              Not yet – I’m still looking
            </Button>
          </div>
        </div>

        {/* Desktop Right Image */}
        
      </div>

      {/* Mobile bottom CTA container */}
      <div className="sm:hidden bg-white shadow-[0px_-4px_4px_0px_rgba(0,0,0,0.05)] w-full">
        <div className="flex flex-col gap-2 items-center justify-end py-3 px-3 w-full">
          <Button
            variant="secondary"
            className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
            onClick={() => onNext(true)}
          >
            Yes, I’ve found a job
          </Button>
          <Button
            variant="secondary"
            className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] border-2 border-[#e6e6e6] text-[#62605c]"
            onClick={() => onNext(false)}
          >
            Not yet – I’m still looking
          </Button>
        </div>
      </div>
    </>
  );
};

export default InitialStep;
