import React from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';

interface CompletionStepYesProps {
  handleFinish: () => void;
}

const CompletionStepYes: React.FC<CompletionStepYesProps> = ({ handleFinish }) => {
  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-6">
        {/* Mobile Image - only visible on mobile */}
        <div className="sm:hidden w-full">
          <div className="relative w-full h-[200px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden">
            <Image
              src="https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/empire-state-compressed.jpg"
              alt="Empire State Building"
              fill
              sizes="100vw"
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        </div>

        {/* Heading */}
        <div className="text-[24px] sm:text-[36px] leading-36 tracking-tight text-warm-gray-800 font-semibold">
          <p>All done, your cancellation's been processed.</p>
        </div>

        {/* Message Body */}
        <p className="text-[20px] font-semibold leading-tight tracking-[-1px] text-warm-gray-800">
          We're stoked to hear you've landed a job and sorted your visa. Big congrats from the team. 🙌
        </p>
      </div>
    </div>
  );
};

export default CompletionStepYes; 