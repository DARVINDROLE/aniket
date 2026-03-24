import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Use service role client to bypass RLS for admin functions
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function GET() {
  try {
    // Check if we have the service role key
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!serviceKey) {
      // Fall back to regular client with auth check
      const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser();
      
      if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      // Verify user is admin/owner
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError || (profile?.role !== 'owner' && profile?.role !== 'admin')) {
        return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
      }
    }

    // Get premium memberships using admin client
    const { data: memberships, error: membershipError } = await supabaseAdmin
      .from('premium_memberships')
      .select('*')
      .order('created_at', { ascending: false });

    if (membershipError) {
      console.error('Error fetching memberships:', membershipError);
      return NextResponse.json({ error: membershipError.message }, { status: 500 });
    }

    // Get profiles with premium role
    const { data: premiumProfiles, error: profileRoleError } = await supabaseAdmin
      .from('profiles')
      .select('id, name, email, avatar_url, role, created_at')
      .eq('role', 'premium');

    if (profileRoleError) {
      console.error('Error fetching premium profiles:', profileRoleError);
    }

    // Build the response
    let members: any[] = memberships || [];

    // Try to get profile data for memberships
    if (members.length > 0) {
      const userIds = members.map(m => m.user_id).filter(Boolean);
      if (userIds.length > 0) {
        const { data: profilesData } = await supabaseAdmin
          .from('profiles')
          .select('id, name, email, avatar_url')
          .in('id', userIds);

        if (profilesData) {
          const profileMap = new Map(profilesData.map(p => [p.id, p]));
          members = members.map(m => ({
            ...m,
            profiles: profileMap.get(m.user_id) || null
          }));
        }
      }
    }

    // Add premium role profiles
    if (premiumProfiles && premiumProfiles.length > 0) {
      const premiumRoleMembers = premiumProfiles.map(profile => ({
        id: `profile-${profile.id}`,
        user_id: profile.id,
        start_date: profile.created_at,
        expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        is_active: true,
        plan_type: 'premium',
        created_at: profile.created_at,
        profiles: {
          name: profile.name,
          email: profile.email,
          avatar_url: profile.avatar_url
        }
      }));
      
      members = [...members, ...premiumRoleMembers];
    }

    return NextResponse.json({ members });
  } catch (error: any) {
    console.error('Error in premium-members API:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
