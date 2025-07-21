import { supabase } from '@/lib/supabase';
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
    const err = error as { code?: string; message?: string };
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
    return err.message || 'An unexpected error occurred.';
  }
  return 'An unexpected error occurred.';
};

/**
 * Creates a cancellation record in the database
 */
export const createCancellation = async (params: CreateCancellationParams): Promise<CancellationRecord> => {
  const { data, error } = await supabase
    .from('cancellations')
    .insert([
      {
        user_id: params.userId,
        subscription_id: params.subscriptionId,
        downsell_variant: params.downsellVariant,
        reason: params.reason,
        accepted_downsell: params.acceptedDownsell,
        feedback: params.feedback,
        reason_detail: params.reasonDetail,
        offered_discount_price: params.offeredDiscountPrice,
        found_job_with_migratemate: params.foundJobWithMigrateMate,
        roles_applied_through_migratemate: params.rolesAppliedThroughMigrateMate,
        companies_emailed_directly: params.companiesEmailedDirectly,
        companies_interviewed_with: params.companiesInterviewedWith,
        provides_lawyer: params.providesLawyer,
        visa_type: params.visaType,
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating cancellation:', error);
    const errorMessage = getErrorMessage(error);
    toast.error('Database error', {
      description: errorMessage
    });
    throw new Error('Failed to create cancellation record');
  }

  return data;
};

/**
 * Updates subscription status to pending_cancellation
 */
export const updateSubscriptionStatus = async (
  subscriptionId: string, 
  status: 'active' | 'pending_cancellation' | 'cancelled'
): Promise<SubscriptionRecord> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', subscriptionId)
    .select()
    .single();

  if (error) {
    console.error('Error updating subscription status:', error);
    const errorMessage = getErrorMessage(error);
    toast.error('Subscription update failed', {
      description: errorMessage
    });
    throw new Error('Failed to update subscription status');
  }

  return data;
};

/**
 * Gets user's subscription information
 */
export const getUserSubscription = async (userId: string): Promise<SubscriptionRecord | null> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (error.code === 'PGRST116') { // No rows found
      return null;
    }
    console.error('Error fetching subscription:', error);
    throw new Error('Failed to fetch subscription information');
  }

  return data;
};

/**
 * Gets existing cancellation record for a user
 */
export const getExistingCancellation = async (userId: string): Promise<CancellationRecord | null> => {
  const { data, error } = await supabase
    .from('cancellations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') { // No rows found
      return null;
    }
    console.error('Error fetching cancellation:', error);
    throw new Error('Failed to fetch cancellation information');
  }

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
    console.log('Service received cancellation request:', params); // Added for debugging
    // Start a transaction-like operation
    // First create the cancellation record
    const cancellation = await createCancellation(params);
    console.log('Cancellation record created:', cancellation); // Added for debugging
    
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

    const { data: updatedSubscription, error } = await supabase
      .from('subscriptions')
      .update({
        monthly_price: params.offeredDiscountPrice,
        status: 'active', // Keep subscription active
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.subscriptionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating subscription with discount:', error);
      const errorMessage = getErrorMessage(error);
      toast.error('Discount application failed', {
        description: errorMessage
      });
      throw error;
    }

    return { cancellation, subscription: updatedSubscription };
  } catch (error) {
    console.error('Error processing downsell acceptance:', error);
    throw new Error('Failed to process downsell acceptance.');
  }
};

/**
 * Checks if a user has accepted a downsell offer in the current billing period.
 */
export const hasUserAcceptedDownsellRecently = async (userId: string, currentPeriodEnd: string): Promise<boolean> => {
  const periodStartDate = new Date(currentPeriodEnd);
  periodStartDate.setDate(periodStartDate.getDate() - 30); // Approximate start of the billing period

  const { data, error } = await supabase
    .from('cancellations')
    .select('id')
    .eq('user_id', userId)
    .eq('accepted_downsell', true)
    .gte('created_at', periodStartDate.toISOString())
    .limit(1);

  if (error) {
    console.error('Error checking for recent downsell acceptance:', error);
    return false; // Fail safe: assume they are eligible if the check fails
  }

  return data && data.length > 0;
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
 * Reactivates a subscription that was cancelled but still within the grace period.
 * This allows users to restore their subscription with the same pricing and billing date.
 * Best practice: Only allow reactivation before current_period_end to maintain original billing cycle.
 */
export const reactivateSubscription = async (subscriptionId: string): Promise<SubscriptionRecord> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .update({ 
      status: 'active',
      updated_at: new Date().toISOString()
    })
    .eq('id', subscriptionId)
    .eq('status', 'pending_cancellation') // Only allow reactivation of pending cancellations
    .select()
    .single();

  if (error) {
    console.error('Error reactivating subscription:', error);
    throw new Error('Failed to reactivate subscription');
  }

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