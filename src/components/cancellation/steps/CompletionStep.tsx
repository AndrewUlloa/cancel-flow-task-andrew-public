import React from 'react';
import Image from 'next/image';
import CompletionStepYes from './CompletionStepYes';

const CompletionStep: React.FC<{ providesLawyer: boolean | null; }> = ({ providesLawyer }) => {
  if (providesLawyer) {
    return <CompletionStepYes />;
  }

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-6">
        {/* Heading */}
        <div className="text-[24px] sm:text-[36px] leading-36 tracking-tight text-warm-gray-800 font-semibold">
          <p>Your cancellation&apos;s all sorted, mate, no more charges.</p>
        </div>

        {/* Message Body */}
        <div className="bg-warm-gray-100 rounded-lg p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full overflow-hidden">
              <Image
                src="https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/mihailo-profile-image.jpg"
                alt="Mihailo Bozic"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-semibold text-warm-gray-800">Mihailo Bozic</p>
              <p className="text-sm text-warm-gray-700">{`<mihailo@migratemate.co>`}</p>
            </div>
          </div>
          <div className="pl-15 text-warm-gray-700">
            <p className="font-semibold">
              I&apos;ll be reaching out soon to help with the visa side of things.
            </p>
            <p>
              We&apos;ve got your back, whether it&apos;s questions, paperwork, or just figuring out your options.
            </p>
            <p>
              Keep an eye on your inbox, I&apos;ll be in touch{' '}
              <span className="underline">shortly</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletionStep; 