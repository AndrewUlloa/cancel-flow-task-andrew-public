import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const currentPeriodEnd = searchParams.get('currentPeriodEnd');

    if (!userId || !currentPeriodEnd) {
      return NextResponse.json(
        { error: 'Missing userId or currentPeriodEnd parameter' },
        { status: 400 }
      );
    }

    const periodStartDate = new Date(currentPeriodEnd);
    periodStartDate.setDate(periodStartDate.getDate() - 30); // Approximate start of billing period

    const { data, error } = await supabase
      .from('cancellations')
      .select('id')
      .eq('user_id', userId)
      .eq('accepted_downsell', true)
      .gte('created_at', periodStartDate.toISOString())
      .limit(1);

    if (error) {
      console.error('Error checking for recent downsell acceptance:', error);
      // Fail safe: return false if check fails
      return NextResponse.json({ data: false });
    }

    return NextResponse.json({ data: data && data.length > 0 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
