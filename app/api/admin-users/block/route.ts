import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { userId, isBlocked } = await request.json();

    if (!userId || isBlocked === undefined) {
      return NextResponse.json(
        { error: 'User ID and blocked status are required' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Update the user's blocked status in profiles table
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        is_blocked: isBlocked,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select();

    if (error) {
      console.error('Error updating user block status:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    console.error('Error in block user API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
