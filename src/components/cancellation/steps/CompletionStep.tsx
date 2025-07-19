import React from 'react';
import CompletionStepYes from './CompletionStepYes';

const CompletionStep: React.FC<{ providesLawyer: boolean | null; handleFinish: () => void; }> = ({ providesLawyer, handleFinish }) => {
  if (providesLawyer) {
    return <CompletionStepYes handleFinish={handleFinish} />;
  }

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-6">
        {/* Heading */}
        <div className="text-[24px] sm:text-[36px] leading-36 tracking-tight text-warm-gray-800 font-semibold">
          <p>Your cancellation’s all sorted, mate, no more charges.</p>
        </div>

        {/* Message Body */}
        <div className="bg-warm-gray-100 rounded-lg p-4 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="http://localhost:3845/assets/6db8c404bdcbbee23e93865a411b928d9daf60cb.png"
              alt="Mihailo Bozic"
              className="w-12 h-12 rounded-full"
            />
            <div>
              <p className="font-semibold text-warm-gray-800">Mihailo Bozic</p>
              <p className="text-sm text-warm-gray-700">{'<mihailo@migratemate.co>'}</p>
            </div>
          </div>
          <div className="pl-15 text-warm-gray-700">
            <p className="font-semibold">
              I’ll be reaching out soon to help with the visa side of things.
            </p>
            <p>
              We’ve got your back, whether it’s questions, paperwork, or just figuring out your options.
            </p>
            <p>
              Keep an eye on your inbox, I’ll be in touch{' '}
              <span className="underline">shortly</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletionStep; 