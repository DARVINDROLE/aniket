import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is admin/owner
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || (profile?.role !== 'owner' && profile?.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    // Get ALL data from premium_memberships
    const { data: allData, error: allError } = await supabase
      .from('premium_memberships')
      .select('*');

    if (allError) {
      console.error('Error fetching memberships:', allError);
      return NextResponse.json({ error: 'Failed to fetch memberships' }, { status: 500 });
    }

    // Get profiles with role='premium'
    const { data: premiumProfiles, error: profileError2 } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('role', 'premium');

    if (profileError2) {
      console.error('Error fetching profiles:', profileError2);
    }

    // Count total
    const totalPremium = (allData?.length || 0) + (premiumProfiles?.length || 0);

    return NextResponse.json({
      count: totalPremium,
      memberships: allData,
      profiles: premiumProfiles
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
