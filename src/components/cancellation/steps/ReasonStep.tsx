import React, { useState } from 'react';
import Button from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

const reasons = [
  'Too expensive',
  'Platform not helpful',
  'Not enough relevant jobs',
  'Decided not to move',
  'Other',
];

interface ReasonStepProps {
  selectedReason: string | null;
  onReasonSelect: (reason: string) => void;
  onAcceptOffer: () => void;
  onCompleteCancellation: () => void;
}

const ReasonStep: React.FC<ReasonStepProps> = ({
  selectedReason,
  onReasonSelect,
  onAcceptOffer,
  onCompleteCancellation,
}) => {
  const isReasonSelected = selectedReason !== null;
  const [showError, setShowError] = useState(false);
  const [detail, setDetail] = useState('');

  const handleAcceptOfferClick = () => {
    if (isReasonSelected) {
      setShowError(false);
      onAcceptOffer();
    } else {
      setShowError(true);
    }
  };

  const handleReasonSelect = (reason: string) => {
    if (showError) {
      setShowError(false);
    }
    onReasonSelect(reason);
    setDetail('');
  };

  // Mapping from reason to placeholder / label text
  const reasonPlaceholders: Record<string, { label: string; type: 'text' | 'number' }> = {
    'Too expensive': { label: 'What would be the maximum you would be willing to pay?*', type: 'number' },
    'Platform not helpful': { label: 'What can we change to make the platform more helpful?*', type: 'text' },
    'Not enough relevant jobs': { label: 'In which way can we make the jobs more relevant?*', type: 'text' },
    'Decided not to move': { label: 'What changed for you to decide to not move?*', type: 'text' },
    Other: { label: 'What would have helped you the most?*', type: 'text' },
  };

  const selectedConfig = selectedReason ? reasonPlaceholders[selectedReason] : null;

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-3 sm:space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-1.08px]">
            What&apos;s the main reason for cancelling?
          </h1>
          <p className="text-[#62605c] text-[16px] tracking-[-0.8px] mt-1">
            Please take a minute to let us know why:
          </p>
        </div>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-[#e6e6e6] sm:hidden" />

        {/* Reason Options */}
        <div className="space-y-4">
          {reasons.map(reason => (
            <motion.div
              key={reason}
              layout
              whileTap={{ scale: 0.97 }}
              initial={false}
              animate={{
                backgroundColor: selectedReason === reason ? '#f6f6f6' : 'rgba(0,0,0,0)',
              }}
              transition={{ type: 'tween', duration: 0.15 }}
              className="flex items-center gap-3 cursor-pointer p-2 -mx-2 rounded-md"
              onClick={() => handleReasonSelect(reason)}
            >
              <motion.div
                className="flex items-center justify-center size-5 border-2 rounded-full border-[#b5b3af]"
                animate={{ borderColor: selectedReason === reason ? '#8952fc' : '#b5b3af' }}
                transition={{ duration: 0.2 }}
              >
                {selectedReason === reason && (
                  <motion.div
                    layoutId="reason-radio-dot"
                    className="size-2.5 bg-[#8952fc] rounded-full"
                  />
                )}
              </motion.div>
              <span className="text-[#62605c] text-[16px] font-medium tracking-[-0.8px]">
                {reason}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Detail Input that appears after reason selection */}
        <AnimatePresence>
          {selectedConfig && (
            <motion.div
              key="detail-input"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {selectedConfig.type === 'number' ? (
                <div className="relative w-full">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    id="detail-number"
                    className="peer w-full h-10 border border-[#62605c] rounded-lg px-3 pt-4 focus:outline-none focus:ring-2 focus:ring-[#8952fc] text-warm-gray-800 placeholder-transparent transition-all duration-300 ease-out"
                    placeholder=" "
                  />
                  <label
                    htmlFor="detail-number"
                    className="absolute left-3 top-2 text-[16px] text-warm-gray-700 pointer-events-none transition-all duration-300 ease-out bg-white px-1 z-10
                      peer-placeholder-shown:top-2 peer-placeholder-shown:text-[16px] peer-placeholder-shown:bg-transparent
                      peer-focus:-top-3 peer-focus:text-[12px] peer-focus:bg-white peer-focus:px-1
                      peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-[12px] peer-not-placeholder-shown:bg-white peer-not-placeholder-shown:px-1"
                  >
                    {selectedConfig.label}
                  </label>
                </div>
              ) : (
                <div className="relative w-full">
                  <textarea
                    id="detail-text"
                    rows={4}
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    className="peer w-full border border-[#62605c] rounded-lg px-3 pt-4 pb-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#8952fc] text-warm-gray-800 placeholder-transparent transition-all duration-300 ease-out"
                    placeholder=" "
                  />
                  <label
                    htmlFor="detail-text"
                    className="absolute left-3 top-2 text-[16px] text-warm-gray-700 pointer-events-none transition-all duration-300 ease-out bg-white px-1 z-10
                      peer-placeholder-shown:top-2 peer-placeholder-shown:text-[16px] peer-placeholder-shown:bg-transparent
                      peer-focus:-top-3 peer-focus:text-[12px] peer-focus:bg-white peer-focus:px-1
                      peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-[12px] peer-not-placeholder-shown:bg-white peer-not-placeholder-shown:px-1"
                  >
                    {selectedConfig.label}
                  </label>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="space-y-2 !mt-8">
          <AnimatePresence>
            {showError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-red-600 text-xs text-center p-2 rounded-md bg-red-100 border border-red-300"
              >
                To help us understand your experience, please select a reason for cancelling*
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            variant="primary"
            className="w-full h-10 rounded-lg bg-[#4abf71] hover:bg-green-600"
            onClick={handleAcceptOfferClick}
          >
            <div className="flex flex-row justify-center items-center gap-1 text-white">
              <span className="text-[16px] font-semibold tracking-[-0.02em] leading-none">Get 50% off</span>
              <span>|</span>
              <div className="flex flex-row items-end gap-1">
                <span className="text-[16px] font-semibold leading-none tracking-[-0.02em]">$12.50</span>
                <span className="line-through text-white/50 text-xs font-normal tracking-[-0.02em] leading-none">
                  $25
                </span>
              </div>
            </div>
          </Button>
          <Button
            onClick={onCompleteCancellation}
            disabled={!isReasonSelected}
            className="w-full h-10 rounded-lg text-[16px] font-semibold tracking-[-0.02em] leading-[100%] bg-[#e6e6e6] text-[#b5b3af] hover:bg-gray-300 disabled:bg-[#e6e6e6] disabled:text-[#b5b3af] disabled:cursor-not-allowed"
          >
            Complete cancellation
          </Button>
        </div>

        {/* Desktop Divider */}
        <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />
      </div>
    </div>
  );
};

export default ReasonStep; 