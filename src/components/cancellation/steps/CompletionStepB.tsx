import React from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface CompletionStepBProps {
  // Callback executed after the CTA is clicked – typically closes the modal & resets state.
  onBackToJobs: () => void;
  currentPeriodEnd?: string;
}

const CompletionStepB: React.FC<CompletionStepBProps> = ({ onBackToJobs, currentPeriodEnd }) => {
  const router = useRouter();

  const handleClick = () => {
    // First close / reset the modal via parent callback
    onBackToJobs();
    // Navigate the user back to the jobs page to continue their journey
    router.push('/jobs');
  };

  const formattedDate = currentPeriodEnd
    ? new Date(currentPeriodEnd).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'the end of the current billing period';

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
        <div className="text-[24px] sm:text-[36px] leading-36 tracking-tight text-warm-gray-800 font-semibold space-y-2">
          <p>Sorry to see you go, mate.</p>
          <p className="text-[20px] sm:text-[30px] tracking-[-0.9px] font-semibold text-warm-gray-800">
            Thanks for being with us, and you’re always welcome back.
          </p>
        </div>

        {/* Message Body */}
        <div className="text-warm-gray-700 text-[16px] tracking-[-0.8px] space-y-4">
          <p>Your subscription is set to end on <span className="font-semibold">{formattedDate}</span>.</p>
          <p>You’ll still have full access until then. No further charges after that.</p>
          <p className="font-normal">Changed your mind? You can reactivate anytime before your end date.</p>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#e6e6e6]" />

        {/* CTA */}
        <Button
          variant="primary"
          className="w-full h-10 rounded-lg bg-[#996eff] hover:bg-[#7b40fc]"
          onClick={handleClick}
        >
          Back to Jobs
        </Button>
      </div>
    </div>
  );
};

export default CompletionStepB; 