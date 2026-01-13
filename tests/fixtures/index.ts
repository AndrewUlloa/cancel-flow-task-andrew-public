import { SubscriptionRecord, CancellationRecord } from '@/services/cancellationService';

export const testFixtures = {
  users: {
    'test-user-1': {
      id: 'test-user-1',
      email: 'test@example.com',
    },
    'test-user-2': {
      id: 'test-user-2',
      email: 'test2@example.com',
    },
  },

  subscriptions: {
    'test-user-1': {
      id: 'test-subscription-1',
      user_id: 'test-user-1',
      monthly_price: 2500, // $25.00 in cents
      original_monthly_price: 2500,
      status: 'active' as const,
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as SubscriptionRecord,
    'test-user-2': {
      id: 'test-subscription-2',
      user_id: 'test-user-2',
      monthly_price: 2500,
      original_monthly_price: 2500,
      status: 'pending_cancellation' as const,
      current_period_end: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as SubscriptionRecord,
  } as Record<string, SubscriptionRecord>,

  cancellations: {
    'test-user-1': {
      id: 'test-cancellation-1',
      user_id: 'test-user-1',
      subscription_id: 'test-subscription-1',
      downsell_variant: 'B' as const,
      reason: 'too_expensive',
      reason_detail: '12.50',
      accepted_downsell: true,
      offered_discount_price: 1250,
      foundJobWithMigrateMate: 'yes',
      rolesAppliedThroughMigrateMate: '1-5',
      companiesEmailedDirectly: '0',
      companiesInterviewedWith: '1-2',
      found_job_with_migratemate: 'yes',
      roles_applied_through_migratemate: '1-5',
      companies_emailed_directly: '0',
      companies_interviewed_with: '1-2',
      provides_lawyer: true,
      visa_type: 'H-1B',
      feedback: 'Great platform overall',
      created_at: new Date().toISOString(),
    } as CancellationRecord,
  } as Record<string, CancellationRecord>,
};
