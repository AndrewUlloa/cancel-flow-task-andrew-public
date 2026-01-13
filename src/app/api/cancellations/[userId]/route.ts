import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { CancellationRecord } from '@/services/cancellationService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const supabase = getSupabaseAdmin();
    const { userId } = await params;

    const { data, error } = await supabase
      .from('cancellations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ data: null }, { status: 200 });
      }
      console.error('Error fetching cancellation:', error);
      return NextResponse.json(
        { error: 'Failed to fetch cancellation information' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: data as CancellationRecord | null });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
