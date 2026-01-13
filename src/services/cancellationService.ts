import { SurveyAnswers } from '@/components/cancellation/CancellationSurveyModal';
import { toast } from 'sonner';

export interface CreateCancellationParams extends SurveyAnswers {
  userId: string;
  subscriptionId: string;
  downsellVariant: 'A' | 'B';
  reason: string;
  reasonDetail?: string;
  offeredDiscountPrice?: number;
  feedback?: string;
  providesLawyer?: boolean;
  visaType?: string;
  acceptedDownsell: boolean;
}

export interface CancellationRecord extends SurveyAnswers {
  id: string;
  user_id: string;
  subscription_id: string;
  downsell_variant: 'A' | 'B';
  reason: string;
  reason_detail?: string;
  offered_discount_price?: number;
  feedback?: string;
  provides_lawyer?: boolean;
  visa_type?: string;
  accepted_downsell: boolean;
  created_at: string;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  monthly_price: number;
  original_monthly_price?: number;
  status: 'active' | 'pending_cancellation' | 'cancelled';
  current_period_end: string;
  created_at: string;
  updated_at: string;
}

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null) {
    const err = error as { code?: string; message?: string; details?: string; error?: string };
    // Check for API error response format
    if (err.error) {
      return err.details || err.error || 'An unexpected error occurred.';
    }
    if (err.code === 'PGRST301') {
      return 'Database connection timeout. Please check your internet connection and try again.';
    }
    if (err.code === 'NETWORK_ERROR') {
      return 'Network error. Please check your internet connection.';
    }
    if (err.message?.includes('timeout')) {
      return 'Request timed out. Please try again.';
    }
    if (err.message?.includes('network')) {
      return 'Network connectivity issue. Please check your connection.';
    }
    return err.message || err.details || 'An unexpected error occurred.';
  }
  return 'An unexpected error occurred.';
};

/**
 * Creates a cancellation record in the database via server-side API
 */
export const createCancellation = async (params: CreateCancellationParams): Promise<CancellationRecord> => {
  const response = await fetch('/api/cancellations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    console.error('Error creating cancellation:', errorData);
    const errorMessage = getErrorMessage(errorData);
    toast.error('Database error', {
      description: errorMessage
    });
    throw new Error('Failed to create cancellation record');
  }

  const { data } = await response.json();
  return data;
};

/**
 * Updates subscription status via server-side API
 */
export const updateSubscriptionStatus = async (
  subscriptionId: string, 
  status: 'active' | 'pending_cancellation' | 'cancelled'
): Promise<SubscriptionRecord> => {
  const response = await fetch(`/api/subscriptions/${subscriptionId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    console.error('Error updating subscription status:', errorData);
    const errorMessage = getErrorMessage(errorData);
    toast.error('Subscription update failed', {
      description: errorMessage
    });
    throw new Error('Failed to update subscription status');
  }

  const { data } = await response.json();
  return data;
};

/**
 * Gets user's subscription information via server-side API
 */
export const getUserSubscription = async (userId: string): Promise<SubscriptionRecord | null> => {
  const response = await fetch(`/api/subscriptions/by-user/${userId}`);

  if (!response.ok) {
    console.error('Error fetching subscription:', response.statusText);
    throw new Error('Failed to fetch subscription information');
  }

  const { data } = await response.json();
  return data;
};

/**
 * Gets existing cancellation record for a user via server-side API
 */
export const getExistingCancellation = async (userId: string): Promise<CancellationRecord | null> => {
  const response = await fetch(`/api/cancellations/${userId}`);

  if (!response.ok) {
    console.error('Error fetching cancellation:', response.statusText);
    throw new Error('Failed to fetch cancellation information');
  }

  const { data } = await response.json();
  return data;
};

/**
 * Complete cancellation flow - creates cancellation record and updates subscription
 */
export const processCancellation = async (params: CreateCancellationParams): Promise<{
  cancellation: CancellationRecord;
  subscription: SubscriptionRecord;
}> => {
  try {
    // Start a transaction-like operation
    // First create the cancellation record
    const cancellation = await createCancellation(params);
    
    // Then update the subscription status
    const subscription = await updateSubscriptionStatus(
      params.subscriptionId,
      'pending_cancellation'
    );
    console.log('Subscription status updated:', subscription); // Added for debugging

    return { cancellation, subscription };
  } catch (error) {
    console.error('Error processing cancellation in service:', error); // Added for debugging
    // Don't show additional toast here as it's already shown in createCancellation/updateSubscriptionStatus
    throw new Error('Failed to process cancellation. Please try again.');
  }
};

/**
 * Processes a downsell acceptance.
 * Creates a cancellation record and updates the subscription price.
 */
export const processDownsellAcceptance = async (params: {
  userId: string;
  subscriptionId: string;
  downsellVariant: 'A' | 'B';
  reason: string;
  reasonDetail?: string;
  offeredDiscountPrice: number;
} & Partial<SurveyAnswers>): Promise<{
  cancellation: CancellationRecord;
  subscription: SubscriptionRecord;
}> => {
  try {
    const cancellation = await createCancellation({
      ...params,
      acceptedDownsell: true,
      foundJobWithMigrateMate: params.foundJobWithMigrateMate || null,
      rolesAppliedThroughMigrateMate: params.rolesAppliedThroughMigrateMate || null,
      companiesEmailedDirectly: params.companiesEmailedDirectly || null,
      companiesInterviewedWith: params.companiesInterviewedWith || null,
    });

    const response = await fetch(`/api/subscriptions/${params.subscriptionId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        monthly_price: params.offeredDiscountPrice,
        status: 'active', // Keep subscription active
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      console.error('Error updating subscription with discount:', errorData);
      const errorMessage = getErrorMessage(errorData);
      toast.error('Discount application failed', {
        description: errorMessage
      });
      throw new Error(errorMessage);
    }

    const { data: updatedSubscription } = await response.json();
    return { cancellation, subscription: updatedSubscription };
  } catch (error) {
    console.error('Error processing downsell acceptance:', error);
    throw new Error('Failed to process downsell acceptance.');
  }
};

/**
 * Checks if a user has accepted a downsell offer in the current billing period via server-side API.
 */
export const hasUserAcceptedDownsellRecently = async (userId: string, currentPeriodEnd: string): Promise<boolean> => {
  const params = new URLSearchParams({
    userId,
    currentPeriodEnd,
  });

  const response = await fetch(`/api/cancellations/check-downsell?${params.toString()}`);

  if (!response.ok) {
    console.error('Error checking for recent downsell acceptance:', response.statusText);
    return false; // Fail safe: assume they are eligible if the check fails
  }

  const { data } = await response.json();
  return data === true;
};

/**
 * Calculates days remaining until subscription access ends (grace period).
 * Used for showing urgency in reactivation UI.
 */
export const getDaysUntilAccessEnds = (currentPeriodEnd: string): number => {
  // To avoid timezone issues, treat all dates as UTC.
  const endDate = new Date(currentPeriodEnd);
  const endDateUTC = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));

  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  const diffTime = endDateUTC.getTime() - todayUTC.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
};

/**
 * Reactivates a subscription that was cancelled but still within the grace period via server-side API.
 * This allows users to restore their subscription with the same pricing and billing date.
 * Best practice: Only allow reactivation before current_period_end to maintain original billing cycle.
 */
export const reactivateSubscription = async (subscriptionId: string): Promise<SubscriptionRecord> => {
  // First check if subscription is in pending_cancellation status
  const subResponse = await fetch(`/api/subscriptions/${subscriptionId}`);
  if (!subResponse.ok) {
    throw new Error('Failed to fetch subscription');
  }
  
  const { data: subscription } = await subResponse.json();
  if (subscription?.status !== 'pending_cancellation') {
    throw new Error('Subscription is not in pending cancellation status');
  }

  const response = await fetch(`/api/subscriptions/${subscriptionId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'active' }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    console.error('Error reactivating subscription:', errorData);
    throw new Error('Failed to reactivate subscription');
  }

  const { data } = await response.json();
  return data;
};

/**
 * Validates user input for security
 */
export const validateCancellationInput = (params: CreateCancellationParams): string[] => {
  const errors: string[] = [];

  if (!params.userId || typeof params.userId !== 'string') {
    errors.push('Invalid user ID');
  }

  if (!params.subscriptionId || typeof params.subscriptionId !== 'string') {
    errors.push('Invalid subscription ID');
  }

  if (!params.downsellVariant || !['A', 'B'].includes(params.downsellVariant)) {
    errors.push('Invalid downsell variant');
  }

  if (params.reason && params.reason.length > 500) {
    errors.push('Cancellation reason is too long (max 500 characters)');
  }

  if (params.feedback && params.feedback.length > 2000) {
    errors.push('Feedback is too long (max 2000 characters)');
  }

  if (params.visaType && params.visaType.length > 100) {
    errors.push('Visa type is too long (max 100 characters)');
  }

  if (typeof params.acceptedDownsell !== 'boolean') {
    errors.push('Invalid downsell acceptance value');
  }

  return errors;
};

/**
 * Sanitizes user input to prevent XSS
 */
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove basic HTML brackets
    .substring(0, 2000); // Limit length, adjusted for potentially longer feedback
}; 