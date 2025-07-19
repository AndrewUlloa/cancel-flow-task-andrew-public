import { supabase } from '@/lib/supabase';

export interface CreateCancellationParams {
  userId: string;
  subscriptionId: string;
  downsellVariant: 'A' | 'B';
  reason: string;
  acceptedDownsell: boolean;
}

export interface CancellationRecord {
  id: string;
  user_id: string;
  subscription_id: string;
  downsell_variant: 'A' | 'B';
  reason: string;
  accepted_downsell: boolean;
  created_at: string;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  monthly_price: number;
  status: 'active' | 'pending_cancellation' | 'cancelled';
  created_at: string;
  updated_at: string;
}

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
        accepted_downsell: params.acceptedDownsell
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating cancellation:', error);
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
    .eq('status', 'active')
    .single();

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
    // Start a transaction-like operation
    // First create the cancellation record
    const cancellation = await createCancellation(params);
    
    // Then update the subscription status
    const subscription = await updateSubscriptionStatus(
      params.subscriptionId,
      'pending_cancellation'
    );

    return { cancellation, subscription };
  } catch (error) {
    console.error('Error processing cancellation:', error);
    throw new Error('Failed to process cancellation. Please try again.');
  }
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

  if (!params.reason || typeof params.reason !== 'string' || params.reason.trim().length === 0) {
    errors.push('Cancellation reason is required');
  }

  if (params.reason && params.reason.length > 500) {
    errors.push('Cancellation reason is too long (max 500 characters)');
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
    .substring(0, 500); // Limit length
}; 