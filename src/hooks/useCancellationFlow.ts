import { useState, useCallback } from 'react';
import { useABTesting } from './useABTesting';

export type CancellationStep = 'reason-selection' | 'downsell-offer' | 'confirmation' | 'completed';

export interface CancellationReason {
  id: string;
  label: string;
  value: string;
}

export interface CancellationData {
  userId: string;
  subscriptionId: string;
  downsellVariant: 'A' | 'B';
  reason?: string;
  acceptedDownsell: boolean;
  currentStep: CancellationStep;
}

export const cancellationReasons: CancellationReason[] = [
  { id: 'too-expensive', label: 'Too expensive', value: 'too_expensive' },
  { id: 'not-using', label: 'Not using it enough', value: 'not_using_enough' },
  { id: 'found-alternative', label: 'Found a better alternative', value: 'found_alternative' },
  { id: 'technical-issues', label: 'Technical issues', value: 'technical_issues' },
  { id: 'temporary-break', label: 'Taking a temporary break', value: 'temporary_break' },
  { id: 'other', label: 'Other', value: 'other' }
];

interface UseCancellationFlowProps {
  userId: string;
  subscriptionId: string;
  monthlyPrice: number;
}

export const useCancellationFlow = ({ userId, subscriptionId, monthlyPrice }: UseCancellationFlowProps) => {
  const { variant, isLoading: variantLoading } = useABTesting(userId);
  
  const [cancellationData, setCancellationData] = useState<CancellationData>({
    userId,
    subscriptionId,
    downsellVariant: variant,
    acceptedDownsell: false,
    currentStep: 'reason-selection'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate downsell pricing
  const downsellPrice = monthlyPrice === 2500 ? 1500 : 1900; // $25→$15, $29→$19

  const updateStep = useCallback((step: CancellationStep) => {
    setCancellationData(prev => ({
      ...prev,
      currentStep: step
    }));
  }, []);

  const selectReason = useCallback((reason: string) => {
    setCancellationData(prev => ({
      ...prev,
      reason
    }));

    // Move to next step based on variant
    if (variant === 'A') {
      updateStep('confirmation');
    } else {
      updateStep('downsell-offer');
    }
  }, [variant, updateStep]);

  const acceptDownsell = useCallback(async () => {
    setIsProcessing(true);
    setError(null);

    try {
      setCancellationData(prev => ({
        ...prev,
        acceptedDownsell: true
      }));

      // TODO: Implement actual payment processing
      console.log('Downsell accepted - redirect to payment processor');
      
      // For now, just log and redirect back to profile
      setTimeout(() => {
        setIsProcessing(false);
        updateStep('completed');
      }, 1000);
    } catch (err) {
      setError('Failed to process downsell. Please try again.');
      setIsProcessing(false);
    }
  }, [updateStep]);

  const declineDownsell = useCallback(() => {
    setCancellationData(prev => ({
      ...prev,
      acceptedDownsell: false
    }));
    updateStep('confirmation');
  }, [updateStep]);

  const confirmCancellation = useCallback(async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // TODO: Implement actual database operations
      console.log('Confirming cancellation:', cancellationData);
      
      // Simulate API call
      setTimeout(() => {
        setIsProcessing(false);
        updateStep('completed');
      }, 1000);
    } catch (err) {
      setError('Failed to cancel subscription. Please try again.');
      setIsProcessing(false);
    }
  }, [cancellationData, updateStep]);

  const resetFlow = useCallback(() => {
    setCancellationData({
      userId,
      subscriptionId,
      downsellVariant: variant,
      acceptedDownsell: false,
      currentStep: 'reason-selection'
    });
    setError(null);
    setIsProcessing(false);
  }, [userId, subscriptionId, variant]);

  return {
    cancellationData,
    currentStep: cancellationData.currentStep,
    variant,
    downsellPrice,
    monthlyPrice,
    isProcessing,
    isLoading: variantLoading,
    error,
    selectReason,
    acceptDownsell,
    declineDownsell,
    confirmCancellation,
    resetFlow,
    updateStep
  };
}; 