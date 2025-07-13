// src/app/api/subscription/route.ts
// Stub API endpoint returning subscription data for testing
// Does not include real authentication or comprehensive error handling

import { NextResponse } from 'next/server'

export async function GET() {
  // TODO: Replace with real user authentication and database query
  // For now, return mock data for testing
  
  const mockSubscriptionData = {
    userId: '550e8400-e29b-41d4-a716-446655440001',
    currentPrice: 25 // $25 USD
  }

  return NextResponse.json(mockSubscriptionData)
} 