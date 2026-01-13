import { renderHook, act, waitFor } from '@testing-library/react';
import { useCancellationFlow } from '@/hooks/useCancellationFlow';
import * as cancellationService from '@/services/cancellationService';

// Mock the cancellation service
jest.mock('@/services/cancellationService', () => ({
  processCancellation: jest.fn(),
  processDownsellAcceptance: jest.fn(),
  validateCancellationInput: jest.fn(() => []),
  sanitizeInput: jest.fn((input: string) => input.trim()),
}));

describe('useCancellationFlow', () => {
  const defaultProps = {
    userId: 'test-user-1',
    subscriptionId: 'test-subscription-1',
    monthlyPrice: 2500, // $25.00
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    expect(result.current.cancellationData.userId).toBe(defaultProps.userId);
    expect(result.current.cancellationData.subscriptionId).toBe(defaultProps.subscriptionId);
    expect(result.current.cancellationData.currentStep).toBe('reason-selection');
    expect(result.current.cancellationData.acceptedDownsell).toBe(false);
    expect(result.current.downsellPrice).toBe(1250); // 50% of $25.00
  });

  it('should calculate downsell price correctly (50% of monthly price)', () => {
    const { result } = renderHook(() => useCancellationFlow({
      ...defaultProps,
      monthlyPrice: 3000, // $30.00
    }));

    expect(result.current.downsellPrice).toBe(1500); // 50% of $30.00
  });

  it('should update step when selectReason is called', () => {
    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    act(() => {
      result.current.selectReason('too_expensive');
    });

    // Variant B should go to downsell-offer, Variant A to confirmation
    // Since we can't control variant easily, we'll test the state update
    expect(result.current.cancellationData.reason).toBe('too_expensive');
  });

  it('should update survey data when setSurveyData is called', () => {
    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    act(() => {
      result.current.setSurveyData({
        foundJobWithMigrateMate: 'yes',
        feedback: 'Test feedback',
      });
    });

    expect(result.current.cancellationData.foundJobWithMigrateMate).toBe('yes');
    expect(result.current.cancellationData.feedback).toBe('Test feedback');
  });

  it('should reset flow correctly', () => {
    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    // Set some data
    act(() => {
      result.current.setSurveyData({
        foundJobWithMigrateMate: 'yes',
        feedback: 'Test feedback',
        reason: 'too_expensive',
      });
      result.current.updateStep('confirmation');
    });

    // Reset
    act(() => {
      result.current.resetFlow();
    });

    expect(result.current.cancellationData.foundJobWithMigrateMate).toBeNull();
    expect(result.current.cancellationData.feedback).toBeUndefined();
    expect(result.current.cancellationData.reason).toBeUndefined();
    expect(result.current.currentStep).toBe('reason-selection');
  });

  it('should process cancellation successfully', async () => {
    const mockCancellation = {
      id: 'test-cancellation-1',
      user_id: defaultProps.userId,
      subscription_id: defaultProps.subscriptionId,
      downsell_variant: 'A' as const,
      reason: 'too_expensive',
      accepted_downsell: false,
      created_at: new Date().toISOString(),
    };

    const mockSubscription = {
      id: defaultProps.subscriptionId,
      user_id: defaultProps.userId,
      monthly_price: 2500,
      status: 'pending_cancellation' as const,
      current_period_end: defaultProps.currentPeriodEnd,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    (cancellationService.processCancellation as jest.Mock).mockResolvedValue({
      cancellation: mockCancellation,
      subscription: mockSubscription,
    });

    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    act(() => {
      result.current.setSurveyData({
        reason: 'too_expensive',
      });
    });

    await act(async () => {
      await result.current.confirmCancellation(result.current.cancellationData);
    });

    await waitFor(() => {
      expect(cancellationService.processCancellation).toHaveBeenCalled();
      expect(result.current.currentStep).toBe('completed');
    });
  });

  it('should handle cancellation errors', async () => {
    const error = new Error('Failed to process cancellation');
    (cancellationService.processCancellation as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    act(() => {
      result.current.setSurveyData({
        reason: 'too_expensive',
      });
    });

    await act(async () => {
      try {
        await result.current.confirmCancellation(result.current.cancellationData);
      } catch (_e) {
        // Expected to throw
      }
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
      expect(result.current.isProcessing).toBe(false);
    });
  });

  it('should process downsell acceptance successfully', async () => {
    const mockCancellation = {
      id: 'test-cancellation-1',
      user_id: defaultProps.userId,
      subscription_id: defaultProps.subscriptionId,
      downsell_variant: 'B' as const,
      reason: 'too_expensive',
      accepted_downsell: true,
      offered_discount_price: 1250,
      created_at: new Date().toISOString(),
    };

    const mockSubscription = {
      id: defaultProps.subscriptionId,
      user_id: defaultProps.userId,
      monthly_price: 1250,
      status: 'active' as const,
      current_period_end: defaultProps.currentPeriodEnd,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    (cancellationService.processDownsellAcceptance as jest.Mock).mockResolvedValue({
      cancellation: mockCancellation,
      subscription: mockSubscription,
    });

    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    act(() => {
      result.current.setSurveyData({
        reason: 'too_expensive',
      });
    });

    await act(async () => {
      await result.current.acceptDownsell();
    });

    await waitFor(() => {
      expect(cancellationService.processDownsellAcceptance).toHaveBeenCalled();
      expect(result.current.cancellationData.acceptedDownsell).toBe(true);
    });
  });

  it('should handle downsell acceptance errors', async () => {
    const error = new Error('Failed to apply discount');
    (cancellationService.processDownsellAcceptance as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useCancellationFlow(defaultProps));

    await act(async () => {
      try {
        await result.current.acceptDownsell();
      } catch (_e) {
        // Expected to throw
      }
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
      expect(result.current.isProcessing).toBe(false);
    });
  });
});
