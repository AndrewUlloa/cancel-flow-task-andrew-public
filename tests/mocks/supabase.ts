import { testFixtures } from '../fixtures';
import { SubscriptionRecord, CancellationRecord } from '@/services/cancellationService';

// Mock Supabase client for unit tests
export const createMockSupabaseClient = () => {
  const mockFrom = jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        order: jest.fn(() => ({
          limit: jest.fn(() => ({
            maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
            single: jest.fn(() => Promise.resolve({ data: null, error: { code: 'PGRST116' } })),
          })),
        })),
        maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
        single: jest.fn(() => Promise.resolve({ data: null, error: { code: 'PGRST116' } })),
        gte: jest.fn(() => ({
          limit: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
      })),
    })),
  }));

  return {
    from: mockFrom,
  };
};

// Helper to set up mock responses for specific scenarios
export const setupMockSubscription = (userId: string, subscription: SubscriptionRecord) => {
  const mockClient = createMockSupabaseClient();
  mockClient.from.mockReturnValue({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        order: jest.fn(() => ({
          limit: jest.fn(() => ({
            maybeSingle: jest.fn(() => Promise.resolve({ data: subscription, error: null })),
          })),
        })),
      })),
    })),
  } as any);
  return mockClient;
};

export const setupMockCancellation = (userId: string, cancellation: CancellationRecord | null) => {
  const mockClient = createMockSupabaseClient();
  mockClient.from.mockReturnValue({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        order: jest.fn(() => ({
          limit: jest.fn(() => ({
            single: jest.fn(() => 
              cancellation 
                ? Promise.resolve({ data: cancellation, error: null })
                : Promise.resolve({ data: null, error: { code: 'PGRST116' } })
            ),
          })),
        })),
      })),
    })),
  } as any);
  return mockClient;
};
