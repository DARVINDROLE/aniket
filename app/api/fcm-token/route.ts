import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { token, userId, enabled } = await request.json();

    if (!token || !userId) {
      return NextResponse.json(
        { error: 'Token and userId are required' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Update the user's profile with FCM token
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        fcm_token: token,
        notification_enabled: enabled ?? true,
        updated_at: new Date().toISOString()
      })
      .select();

    if (error) {
      console.error('Error saving FCM token:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    console.error('Error in FCM token API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

// GET - Fetch FCM tokens for all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const supabase = await createAdminClient();
    
    // Get all users with FCM tokens
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, fcm_token, notification_enabled, role')
      .not('fcm_token', 'is', null);

    if (error) {
      console.error('Error fetching FCM tokens:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ tokens: data });
  } catch (error: unknown) {
    console.error('Error in FCM token GET API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
