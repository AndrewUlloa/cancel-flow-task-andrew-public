import { http, HttpResponse } from 'msw';
import { testFixtures } from '../fixtures';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://test.supabase.co';

export const handlers = [
  // Mock Supabase PostgREST API - subscriptions
  http.get(`${SUPABASE_URL}/rest/v1/subscriptions`, ({ request }) => {
    const url = new URL(request.url);
    // Supabase uses query params like user_id=eq.test-user-1
    const userIdParam = url.searchParams.get('user_id');
    const userId = userIdParam?.split('.')[1] || userIdParam;
    
    if (userId && testFixtures.subscriptions[userId]) {
      return HttpResponse.json([testFixtures.subscriptions[userId]]);
    }
    
    return HttpResponse.json([]);
  }),

  // Mock Supabase PostgREST API - cancellations GET
  http.get(`${SUPABASE_URL}/rest/v1/cancellations`, ({ request }) => {
    const url = new URL(request.url);
    const userIdParam = url.searchParams.get('user_id');
    const userId = userIdParam?.split('.')[1] || userIdParam;
    
    if (userId && testFixtures.cancellations[userId]) {
      return HttpResponse.json([testFixtures.cancellations[userId]]);
    }
    
    return HttpResponse.json([]);
  }),

  // Mock Supabase PostgREST API - cancellations POST
  http.post(`${SUPABASE_URL}/rest/v1/cancellations`, async ({ request }) => {
    const body = await request.json() as any;
    const newCancellation = {
      id: `test-cancellation-${Date.now()}`,
      ...body,
      created_at: new Date().toISOString(),
    };
    return HttpResponse.json(newCancellation, { status: 201 });
  }),

  // Mock Supabase PostgREST API - subscriptions PATCH
  http.patch(`${SUPABASE_URL}/rest/v1/subscriptions`, async ({ request }) => {
    const url = new URL(request.url);
    const idParam = url.searchParams.get('id');
    const subscriptionId = idParam?.split('.')[1] || idParam;
    
    if (subscriptionId) {
      const body = await request.json() as any;
      const baseSubscription = Object.values(testFixtures.subscriptions).find(
        sub => sub.id === subscriptionId
      ) || testFixtures.subscriptions['test-user-1'];
      
      const updated = {
        ...baseSubscription,
        ...body,
        updated_at: new Date().toISOString(),
      };
      return HttpResponse.json(updated);
    }
    
    return HttpResponse.json(null, { status: 404 });
  }),
];
