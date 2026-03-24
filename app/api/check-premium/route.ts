import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    // Get user ID from auth header or query
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Get user profile with retry logic for 503 errors
    let profileData = null;
    let profileError = null;
    const maxRetries = 2;
    
    for (let i = 0; i < maxRetries; i++) {
      const result = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      
      profileData = result.data;
      profileError = result.error;
      
      if (!profileError) break;
      
      // Check if it's a service error (503)
      if (profileError.code === '503' || profileError.message?.includes('service')) {
        console.warn(`Supabase 503 on check-premium, retry ${i + 1}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      break;
    }

    if (profileError) {
      // Handle service unavailable gracefully
      if (profileError.code === '503' || profileError.message?.includes('service')) {
        console.warn('Supabase service unavailable, returning default premium status');
        return NextResponse.json({ 
          isPremium: false, 
          warning: 'Service temporarily unavailable' 
        });
      }
      console.error('Profile error:', profileError);
    }

    // Check if role is premium or owner
    if (profileData?.role === 'premium' || profileData?.role === 'owner') {
      return NextResponse.json({ 
        isPremium: true,
        role: profileData.role
      });
    }

    // Also check premium_memberships table as fallback
    try {
      const { data: membershipData } = await supabase
        .from('premium_memberships')
        .select('is_active, expiry_date')
        .eq('user_id', userId)
        .single();

      if (membershipData) {
        const isActive = membershipData.is_active && new Date(membershipData.expiry_date) > new Date();
        return NextResponse.json({ 
          isPremium: isActive,
          role: 'membership'
        });
      }
    } catch (membershipError) {
      console.log('No membership data found');
    }

    return NextResponse.json({ 
      isPremium: false,
      role: profileData?.role || 'user'
    });
  } catch (error: unknown) {
    console.error('Error checking premium status:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage, isPremium: false },
      { status: 500 }
    );
  }
}
