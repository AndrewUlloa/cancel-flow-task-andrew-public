import React, { useState } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import { CancellationReason, cancellationReasons } from '@/hooks/useCancellationFlow';

const reasonButtonVariants = cva(
  'w-full p-4 text-left border rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      selected: {
        true: 'border-[#8952fc] bg-purple-50 text-purple-900',
        false: 'border-gray-200 bg-white text-gray-900 hover:border-gray-300 hover:bg-gray-50'
      }
    }
  }
);

const radioIndicatorVariants = cva(
  'w-5 h-5 rounded-full border-2 flex items-center justify-center',
  {
    variants: {
      selected: {
        true: 'border-[#8952fc] bg-[#8952fc]',
        false: 'border-gray-300'
      }
    }
  }
);

interface CancellationReasonSelectorProps {
  onSelectReason: (reason: string) => void;
  isProcessing?: boolean;
}

const CancellationReasonSelector: React.FC<CancellationReasonSelectorProps> = ({
  onSelectReason,
  isProcessing = false
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');

  const handleReasonSelect = (reason: CancellationReason) => {
    setSelectedReason(reason.value);
    if (reason.value !== 'other') {
      setCustomReason('');
    }
  };

  const handleSubmit = () => {
    if (!selectedReason) return;
    
    const finalReason = selectedReason === 'other' && customReason.trim() 
      ? customReason.trim() 
      : selectedReason;
    
    onSelectReason(finalReason);
  };

  const isSubmitDisabled = !selectedReason || 
    (selectedReason === 'other' && !customReason.trim()) || 
    isProcessing;

  return (
    <div className="p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          We&apos;re sorry to see you go
        </h2>
        <p className="text-gray-600">
          Help us improve by letting us know why you&apos;re canceling
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {cancellationReasons.map((reason) => (
          <button
            key={reason.id}
            onClick={() => handleReasonSelect(reason)}
            disabled={isProcessing}
            className={cn(reasonButtonVariants({ selected: selectedReason === reason.value }))}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{reason.label}</span>
              <div className={cn(radioIndicatorVariants({ selected: selectedReason === reason.value }))}>
                {selectedReason === reason.value && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {selectedReason === 'other' && (
        <div className="mb-6">
          <label htmlFor="custom-reason" className="block text-sm font-medium text-gray-700 mb-2">
            Please specify your reason
          </label>
          <textarea
            id="custom-reason"
            rows={3}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Tell us more about your reason for canceling..."
            disabled={isProcessing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#8952fc] focus:border-[#8952fc] disabled:opacity-50 disabled:cursor-not-allowed"
            maxLength={500}
          />
          <div className="mt-1 text-sm text-gray-500">
            {customReason.length}/500 characters
          </div>
        </div>
      )}

      <div className="flex space-x-3">
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={isSubmitDisabled}
          isLoading={isProcessing}
          className="flex-1"
        >
          Continue
        </Button>
      </div>
    </div>
  );
};

export default CancellationReasonSelector; 