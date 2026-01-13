import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { CreateCancellationParams, CancellationRecord } from '@/services/cancellationService';

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const body: CreateCancellationParams = await request.json();

    const { data, error } = await supabase
      .from('cancellations')
      .insert([
        {
          user_id: body.userId,
          subscription_id: body.subscriptionId,
          downsell_variant: body.downsellVariant,
          reason: body.reason,
          accepted_downsell: body.acceptedDownsell,
          feedback: body.feedback,
          reason_detail: body.reasonDetail,
          offered_discount_price: body.offeredDiscountPrice,
          found_job_with_migratemate: body.foundJobWithMigrateMate,
          roles_applied_through_migratemate: body.rolesAppliedThroughMigrateMate,
          companies_emailed_directly: body.companiesEmailedDirectly,
          companies_interviewed_with: body.companiesInterviewedWith,
          provides_lawyer: body.providesLawyer,
          visa_type: body.visaType,
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating cancellation:', error);
      return NextResponse.json(
        { error: 'Failed to create cancellation record', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: data as CancellationRecord });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
