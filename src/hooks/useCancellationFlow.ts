import { useState, useCallback } from 'react';
import { useABTesting } from './useABTesting';
import {
  processCancellation,
  validateCancellationInput,
  sanitizeInput,
  CreateCancellationParams,
  processDownsellAcceptance,
} from '@/services/cancellationService';
import { SurveyAnswers } from '@/components/cancellation/CancellationSurveyModal';
import { toast } from 'sonner';

export type CancellationStep = 'reason-selection' | 'downsell-offer' | 'confirmation' | 'completed';

export interface CancellationReason {
  id: string;
  label: string;
  value: string;
}

export interface CancellationData extends SurveyAnswers {
  userId: string;
  subscriptionId: string;
  downsellVariant: 'A' | 'B';
  reason?: string;
  feedback?: string;
  providesLawyer?: boolean;
  visaType?: string;
  acceptedDownsell: boolean;
  currentStep: CancellationStep;
  currentPeriodEnd?: string;
  reasonDetail?: string;
  offeredDiscountPrice?: number;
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
  currentPeriodEnd?: string;
}

export const useCancellationFlow = ({ userId, subscriptionId, monthlyPrice, currentPeriodEnd }: UseCancellationFlowProps) => {
  const { variant, isLoading: variantLoading } = useABTesting(userId);
  
  const [cancellationData, setCancellationData] = useState<CancellationData>({
    userId,
    subscriptionId,
    downsellVariant: variant,
    acceptedDownsell: false,
    currentStep: 'reason-selection',
    foundJobWithMigrateMate: null,
    rolesAppliedThroughMigrateMate: null,
    companiesEmailedDirectly: null,
    companiesInterviewedWith: null,
    currentPeriodEnd,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate downsell pricing
  const downsellPrice = monthlyPrice / 2;

  const updateStep = useCallback((step: CancellationStep) => {
    setCancellationData(prev => ({
      ...prev,
      currentStep: step
    }));
  }, []);

  const setSurveyData = useCallback((surveyData: Partial<SurveyAnswers> & {
    feedback?: string;
    providesLawyer?: boolean;
    visaType?: string;
    reason?: string;
    reasonDetail?: string;
  }) => {
    setCancellationData(prev => ({
      ...prev,
      ...surveyData,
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
      await processDownsellAcceptance({
        userId: cancellationData.userId,
        subscriptionId: cancellationData.subscriptionId,
        downsellVariant: cancellationData.downsellVariant,
        reason: cancellationData.reason || 'Not specified',
        reasonDetail: cancellationData.reasonDetail,
        offeredDiscountPrice: downsellPrice,
        // Pass all collected survey data
        foundJobWithMigrateMate: cancellationData.foundJobWithMigrateMate,
        rolesAppliedThroughMigrateMate: cancellationData.rolesAppliedThroughMigrateMate,
        companiesEmailedDirectly: cancellationData.companiesEmailedDirectly,
        companiesInterviewedWith: cancellationData.companiesInterviewedWith,
      });
      setCancellationData(prev => ({ ...prev, acceptedDownsell: true }));
      toast.success('Discount applied successfully!', {
        description: `Your subscription is now $${(downsellPrice / 100).toFixed(2)}/month. You won't be charged until your next billing date.`
      });
    } catch (err) {
      console.error('Failed to process downsell:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to apply discount';
      toast.error('Failed to apply discount', {
        description: errorMessage
      });
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  }, [cancellationData, downsellPrice, setCancellationData]);

  const declineDownsell = useCallback(() => {
    setCancellationData(prev => ({
      ...prev,
      acceptedDownsell: false
    }));
    updateStep('confirmation');
  }, [updateStep]);

  const confirmCancellation = useCallback(
    async (data: CancellationData) => {
      setIsProcessing(true);
      setError(null);

      try {
        console.log('Starting cancellation process with data:', data);
        const finalData: CreateCancellationParams = {
          ...data,
          reason: data.reason || 'Not specified',
          feedback: data.feedback ? sanitizeInput(data.feedback) : undefined,
          visaType: data.visaType ? sanitizeInput(data.visaType) : undefined,
        };

        const validationErrors = validateCancellationInput(finalData);
        if (validationErrors.length > 0) {
          console.error('Validation errors:', validationErrors);
          toast.error('Please check your information', {
            description: validationErrors.join(', ')
          });
          throw new Error(validationErrors.join(', '));
        }

        console.log('Submitting sanitized data to service:', finalData);
        await processCancellation(finalData);

        console.log('Cancellation process completed successfully.');
        toast.success('Subscription cancelled successfully', {
          description: 'Your cancellation has been processed and you\'ll receive access until your billing period ends.'
        });
        setIsProcessing(false);
        updateStep('completed');
      } catch (err) {
        console.error('Cancellation process failed:', err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        toast.error('Failed to process cancellation', {
          description: errorMessage
        });
        setError(errorMessage);
        setIsProcessing(false);
        throw err;
      }
    }, [updateStep]
  );

  const resetFlow = useCallback(() => {
    setCancellationData({
      userId,
      subscriptionId,
      downsellVariant: variant,
      acceptedDownsell: false,
      currentStep: 'reason-selection',
      foundJobWithMigrateMate: null,
      rolesAppliedThroughMigrateMate: null,
      companiesEmailedDirectly: null,
      companiesInterviewedWith: null,
      currentPeriodEnd,
    });
    setError(null);
    setIsProcessing(false);
  }, [userId, subscriptionId, variant, currentPeriodEnd]);

  return {
    cancellationData,
    currentStep: cancellationData.currentStep,
    variant,
    downsellPrice,
    monthlyPrice,
    isProcessing,
    isLoading: variantLoading,
    error,
    setSurveyData,
    selectReason,
    acceptDownsell,
    declineDownsell,
    confirmCancellation,
    resetFlow,
    updateStep
  };
}; 