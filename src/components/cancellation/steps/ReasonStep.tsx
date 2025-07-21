import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import Button from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const reasons = [
  'Too expensive',
  'Platform not helpful',
  'Not enough relevant jobs',
  'Decided not to move',
  'Other',
];

interface ReasonStepProps {
  selectedReason: string | null;
  onReasonSelect: (reason: string | null, detail: string) => void;
  onAcceptOffer: () => void;
  /**
   * Callback to inform the parent component whether the step is complete.
   * The parent can then enable / disable the shared Continue button.
   */
  onCompletionChange: (complete: boolean) => void;
  monthlyPrice: number; // Price in cents
  isOfferDisabled: boolean;
  userHasFoundJob: boolean | null;
}

const ReasonStep: React.FC<ReasonStepProps> = ({
  selectedReason,
  onReasonSelect,
  onAcceptOffer,
  onCompletionChange,
  monthlyPrice,
  isOfferDisabled,
  userHasFoundJob,
}) => {
  const isReasonSelected = selectedReason !== null;
  const [showError, setShowError] = useState(false);
  const [detail, setDetail] = useState('');
  const [optionsExited, setOptionsExited] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [order, setOrder] = useState<string[]>(reasons);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const reasonRefs = useRef<(HTMLDivElement | null)[]>([]);
  const detailInputRef = useRef<(HTMLInputElement & HTMLTextAreaElement) | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset local state when selectedReason is cleared from outside (e.g., navigation back)
  useEffect(() => {
    if (selectedReason === null) {
      setDetail('');
      setOptionsExited(false);
      setShowError(false);
      setFocusedIndex(0); // Reset focus to the first item
      setIsExiting(false); // Reset exiting state
    }
  }, [selectedReason]);

  // Focus the first reason on mount or when the selection is cleared
  useEffect(() => {
    if (!selectedReason) {
      // Find the ref corresponding to the currently focused index and focus it.
      const targetRef = reasonRefs.current[focusedIndex];
      if (targetRef) {
        targetRef.focus();
      }
    }
  }, [selectedReason, focusedIndex]);

  const originalPrice = monthlyPrice / 100;
  const discountedPrice = originalPrice / 2;

  const handleAcceptOfferClick = () => {
    if (isReasonSelected) {
      setShowError(false);
      onAcceptOffer();
    } else {
      setShowError(true);
    }
  };

  const handleDetailChange = (newDetail: string) => {
    // Allow only numeric input with up to two decimal places
    if (newDetail === '' || /^[0-9]*\.?[0-9]{0,2}$/.test(newDetail)) {
      setDetail(newDetail);
      if (selectedReason) {
        onReasonSelect(selectedReason, newDetail);
      }
    }
  };

  const handleTextDetailChange = (newDetail: string) => {
    setDetail(newDetail);
    if (selectedReason) {
      onReasonSelect(selectedReason, newDetail);
    }
  };

  const handlePriceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // If focus is moving to another element within our component, do nothing.
    // Let the other element's event handlers manage the state.
    if (containerRef.current?.contains(e.relatedTarget as Node)) {
      return;
    }
    
    const value = parseFloat(e.target.value);

    // If the input is empty or not a number, clear it to show placeholder
    if (isNaN(value)) {
      setDetail('');
      if (selectedReason) onReasonSelect(selectedReason, '');
      return;
    }

    const min = 1.00;
    const max = originalPrice > 1 ? parseFloat((originalPrice - 0.01).toFixed(2)) : 1.00;

    let finalValue = value;
    if (value < min) {
      finalValue = min;
    } else if (value > max) {
      finalValue = max;
    }

    const formattedValue = finalValue.toFixed(2);
    setDetail(formattedValue);
    if (selectedReason) {
      onReasonSelect(selectedReason, formattedValue);
    }
  };

  const updatePrice = (offset: number) => {
    const currentValue = parseFloat(detail) || discountedPrice;
    let newValue = currentValue + offset;

    const min = 1.00;
    const max = originalPrice > 1 ? parseFloat((originalPrice - 0.01).toFixed(2)) : 1.00;

    if (newValue < min) newValue = min;
    if (newValue > max) newValue = max;

    const formattedValue = newValue.toFixed(2);
    setDetail(formattedValue);
    if (selectedReason) {
      onReasonSelect(selectedReason, formattedValue);
    }
  };

  const handlePriceKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      updatePrice(1.00);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updatePrice(-1.00);
    }
  };

  const handleReasonSelect = (reason: string) => {
    if (showError) {
      setShowError(false);
    }
    
    // If the user clicks the same reason again, deselect it by staging the exit animation.
    if (reason === selectedReason) {
      // start exit sequence
      setIsExiting(true);
      return;
    }

    // re-order so the newly-selected reason appears first
    setOrder(prev => [reason, ...prev.filter(r => r !== reason)]);
    setFocusedIndex(0);

    // select new reason
    setOptionsExited(false);
    setDetail('');
    onReasonSelect(reason, '');
  };

  const handleReasonListKeyDown = (e: KeyboardEvent) => {
    if (selectedReason) return;

    let newIndex = focusedIndex;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      newIndex = (focusedIndex + 1) % order.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      newIndex = (focusedIndex - 1 + order.length) % order.length;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleReasonSelect(order[focusedIndex]);
      return;
    }

    if (newIndex !== focusedIndex) {
      setFocusedIndex(newIndex);
      reasonRefs.current[newIndex]?.focus();
    }
  };

  // Mapping from reason to placeholder / label text
  const reasonPlaceholders: Record<string, { label: string; type: 'text' | 'number' }> = {
    'Too expensive': { label: 'What price feels fair to you? (USD)', type: 'number' },
    'Platform not helpful': { label: 'What can we change to make the platform more helpful?\u00A0*', type: 'text' },
    'Not enough relevant jobs': { label: 'In which way can we make the jobs more relevant?\u00A0*', type: 'text' },
    'Decided not to move': { label: 'What changed for you to decide to not move?\u00A0*', type: 'text' },
    Other: { label: 'What would have helped you the most?\u00A0*', type: 'text' },
  };

  const selectedConfig = selectedReason ? reasonPlaceholders[selectedReason] : null;

  // Focus the detail input when it appears
  useEffect(() => {
    if (selectedConfig && optionsExited) {
      detailInputRef.current?.focus();
    }
  }, [selectedConfig, optionsExited]);

  // Character count for text reasons (same threshold 25 chars)
  const charCount = detail.trim().length;
  const isDetailComplete =
    (selectedConfig && selectedConfig.type === 'number')
      ? detail.trim().length > 0 // Any numeric value provided satisfies completion
      : charCount >= 25;

  // Inform parent whenever completion state changes
  React.useEffect(() => {
    const isStepComplete = isReasonSelected && isDetailComplete;
    onCompletionChange(isStepComplete);
  }, [isReasonSelected, isDetailComplete, onCompletionChange]);

  const progress = selectedConfig && selectedConfig.type === 'text' ? Math.min((charCount / 25) * 100, 100) : 0;

  return (
    <div ref={containerRef} className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-3 sm:space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-[22px] sm:text-[36px] font-semibold text-[#41403d] leading-normal sm:leading-[36px] tracking-[-1.08px]">
            What&apos;s the main reason for cancelling?{'\u00A0'}
          </h1>
          <p className="text-[#62605c] text-[16px] tracking-[-0.8px] mt-1">
            Please take a minute to let us know why:
          </p>
        </div>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-[#e6e6e6] sm:hidden" />

        {/* Reason Options */}
        <div role="radiogroup" onKeyDown={handleReasonListKeyDown}>
          <AnimatePresence initial={false} onExitComplete={() => setOptionsExited(true)}>
            {order.map((reason, index) => (
              (selectedReason === null || selectedReason === reason) && (
              <motion.div
                ref={el => {
                  reasonRefs.current[index] = el;
                }}
                key={reason}
                role="radio"
                aria-checked={selectedReason === reason}
                tabIndex={selectedReason ? -1 : (index === focusedIndex ? 0 : -1)}
                onFocus={() => {
                  if (!selectedReason) {
                    setFocusedIndex(index);
                  }
                }}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8952fc]"
                onClick={() => handleReasonSelect(reason)}
              >
                <div className="flex items-center justify-center size-5 border-2 rounded-full border-[#b5b3af] transition-colors">
                  {selectedReason === reason && <div className="size-2.5 bg-[#8952fc] rounded-full" />}
                </div>
                <span className="text-[#62605c] text-[16px] font-medium tracking-[-0.8px]">
                  {reason}
                </span>
              </motion.div>
              )
            ))}
          </AnimatePresence>
        </div>

        {/* Detail Input that appears after reason selection */}
        <AnimatePresence
          onExitComplete={() => {
            // This callback fires after the exit animation is complete.
            // We check isExiting to ensure this logic only runs during a deselect sequence.
            if (isExiting) {
              setTimeout(() => {
                onReasonSelect(null, '');
                setIsExiting(false);
                // keep the order; focus first radio now at index 0
                setFocusedIndex(0);
              }, 200); // 0.2s delay
            }
          }}
        >
          {selectedConfig && optionsExited && !isExiting && (
            <motion.div
              key="detail-input"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="space-y-2"
            >
              {selectedConfig.type === 'number' ? (
                <div className="relative w-full">
                  <input
                    ref={detailInputRef as React.RefObject<HTMLInputElement>}
                    type="text" // Change to text to have full control over the input
                    inputMode="decimal" // This shows a numeric-friendly keyboard on mobile devices
                    min="1"
                    max={originalPrice > 1 ? (originalPrice - 0.01).toFixed(2) : "1"}
                    step="1.00"
                    value={detail}
                    onChange={(e) => handleDetailChange(e.target.value)}
                    onBlur={handlePriceBlur}
                    onKeyDown={handlePriceKeyDown}
                    id="detail-number"
                    className="peer w-full h-10 border border-[#62605c] rounded-lg px-3 pt-4 focus:outline-none focus:ring-2 focus:ring-[#8952fc] text-warm-gray-800 placeholder-transparent transition-all duration-300 ease-out"
                    placeholder={discountedPrice.toFixed(2)}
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
                <div className="relative w-full space-y-2">
                  <textarea
                    ref={detailInputRef as React.RefObject<HTMLTextAreaElement>}
                    id="detail-text"
                    rows={4}
                    value={detail}
                    onChange={(e) => handleTextDetailChange(e.target.value)}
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
                  {/* Character counter with progress bar */}
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={cn(
                            'h-1.5 rounded-full transition-all duration-300 ease-out',
                            isDetailComplete ? 'bg-[#4ABF71]' : 'bg-[#8952fc]'
                          )}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                    <div
                      className={cn(
                        'ml-3 text-[12px] select-none transition-colors duration-200',
                        charCount === 0 ? 'text-gray-400' :
                        charCount < 10 ? 'text-gray-500' :
                        charCount < 25 ? 'text-[#8952fc]' : 'text-[#4ABF71]'
                      )}
                    >
                      {charCount < 25 ? (
                        <span>{charCount}/25 characters</span>
                      ) : (
                        <span>✓ {charCount} characters</span>
                      )}
                    </div>
                  </div>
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
          {userHasFoundJob === false && (
            <>
              <Button
                variant="primary"
                className="w-full h-10 rounded-lg bg-[#4abf71] hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                onClick={handleAcceptOfferClick}
                disabled={isOfferDisabled}
              >
                <div className="flex flex-row justify-center items-center gap-1 text-white">
                  <span className="text-[16px] font-semibold tracking-[-0.02em] leading-none">Get 50% off</span>
                  <span>|</span>
                  <div className="flex flex-row items-end gap-1">
                    <span className="text-[16px] font-semibold leading-none tracking-[-0.02em]">${discountedPrice.toFixed(2)}</span>
                    <span className="line-through text-white/50 text-xs font-normal tracking-[-0.02em] leading-none">
                      ${originalPrice}
                    </span>
                  </div>
                </div>
              </Button>
              {isOfferDisabled && (
                <p className="text-xs text-center text-gray-500 italic tracking-[-0.6px]">
                  You have already claimed this offer in the current billing period.
                </p>
              )}
            </>
          )}
        </div>

        {/* Desktop Divider */}
        <div className="hidden sm:block w-full h-px bg-[#e6e6e6]" />
      </div>
    </div>
  );
};

export default ReasonStep; 