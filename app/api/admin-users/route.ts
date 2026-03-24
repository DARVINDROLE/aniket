import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();
    
    // Fetch all users from profiles table
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      
      // Fallback: get users from auth
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError) {
        console.error('Error fetching auth users:', authError);
        return NextResponse.json(
          { error: authError.message },
          { status: 500 }
        );
      }
      
      // Map auth users to profile format
      const users = authData.users.map(user => ({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        role: 'user',
        avatar_url: user.user_metadata?.avatar_url || '',
        is_blocked: false,
        created_at: user.created_at,
        updated_at: user.updated_at || user.created_at
      }));
      
      return NextResponse.json({ users });
    }

    return NextResponse.json({ users: profiles || [] });
  } catch (error: unknown) {
    console.error('Error in admin users API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
