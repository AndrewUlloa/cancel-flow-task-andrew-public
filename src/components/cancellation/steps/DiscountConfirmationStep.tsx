import React from 'react';
import SharedImage from '../SharedImage';
import { motion } from 'framer-motion';
import { useABTesting } from '@/hooks/useABTesting';

// Mock job data that matches the Figma design
const mockJob = {
  company: "Randstad USA",
  location: "Memphis, Tennessee",
  title: "Automation Controls Engineer",
  type: "Full Time",
  level: "Associate",
  education: "Bachelor's",
  remote: "On-Site",
  isNew: true,
  salary: "$150,000/yr - $170,000/yr",
  visaSponsored: true,
  description: "The Electrical Automation Controls Engineer will design, implement, and maintain industrial automation systems, specializing in PLC programming using Siemens & Rockwell products/devices. Ideal candidates should have a Bachelor's degree in Electrical Engineering and at least 3-5 years of industrial automation experience. This role offers autonomy and is crucial for growth at a supportive company. Key benefits include comprehensive healthcare and retirement plans."
};

interface DiscountConfirmationStepProps {
  userId?: string;
}

const DiscountConfirmationStep: React.FC<DiscountConfirmationStepProps> = ({ userId = 'default-user' }) => {
  const { variant } = useABTesting(userId);

  if (variant === 'B') {
    // Variant B: Job Recommendations (matches Figma design)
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
              <h2 className="text-[24px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[47px] tracking-[-1.08px]">
                Awesome — we&apos;ve pulled together a few roles that seem like a great fit for you.
              </h2>
              
              {/* Subheading */}
              <div className="text-[16px] font-semibold text-[#62605c] tracking-[-0.8px] leading-[19px]">
                <p>Take a look and see what sparks your interest.</p>
              </div>
            </div>

            {/* Job Card */}
            <div className="bg-white border border-[#e6e6e6] rounded-lg p-4 space-y-3">
              {/* Company Header */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                  R
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-[#41403d] text-[16px]">{mockJob.title}</h3>
                    {mockJob.isNew && (
                      <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                        NEW JOB
                      </span>
                    )}
                  </div>
                  <p className="text-[#62605c] text-[14px]">{mockJob.company} • {mockJob.location}</p>
                </div>
              </div>

              {/* Job Details */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{mockJob.type}</span>
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{mockJob.level}</span>
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{mockJob.education}</span>
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{mockJob.remote}</span>
              </div>

              {/* Salary and Visa Info */}
              <div className="space-y-2">
                <p className="font-semibold text-[#41403d] text-[14px]">{mockJob.salary}</p>
                {mockJob.visaSponsored && (
                  <div className="flex items-center gap-2">
                    <span className="text-green-600 text-sm">✓</span>
                    <span className="text-[#62605c] text-[12px]">Visa sponsored by company in the last year</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Divider */}
          <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />
        </div>

        {/* Desktop Right Image */}
        <SharedImage />
      </motion.div>
    );
  }

  // Variant A: Original Discount Confirmation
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
            Great choice, mate!{'\u00A0'}<br /> <span className="text-[32px]">You&apos;re still on the path to your dream role.</span> <span className="text-[32px] text-[#996eff]">Let&apos;s make it happen together!{'\u00A0'}</span>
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
