import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userIds = searchParams.get('userIds'); // Comma-separated list of IDs

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('Missing SUPABASE_SERVICE_ROLE_KEY in get-profile route');
      return NextResponse.json(
        { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is missing' },
        { status: 500 }
      );
    }

    const supabase = await createAdminClient();

    // Handle bulk profile fetch
    if (userIds) {
      const ids = userIds.split(',').filter(Boolean);
      if (ids.length === 0) {
        return NextResponse.json({ profiles: [] });
      }

      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, name, email, avatar_url, role')
        .in('id', ids);

      if (error) {
        // Handle service unavailable (503) - Supabase might be rate limited
        if (error.code === '503' || error.message.includes('service')) {
          console.warn('Supabase service unavailable, returning empty profiles');
          return NextResponse.json({ profiles: [], warning: 'Service temporarily unavailable' });
        }
        console.error('Error fetching profiles:', error);
        return NextResponse.json(
          { error: error.message, profiles: [] },
          { status: 500 }
        );
      }

      return NextResponse.json({ profiles: profiles || [] });
    }

    // Handle single profile fetch
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user profile with retry logic
    let profile = null;
    let error = null;
    const retries = 2;
    
    for (let i = 0; i < retries; i++) {
      const result = await supabase
        .from('profiles')
        .select('id, name, email, avatar_url, role')
        .eq('id', userId)
        .single();
      
      profile = result.data;
      error = result.error;
      
      if (!error) break;
      
      // If service unavailable, wait and retry
      if (error.code === '503' || error.message?.includes('service')) {
        console.warn(`Supabase 503, retry ${i + 1}/${retries}`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      break;
    }

    if (error) {
      // Handle service unavailable (503)
      if (error.code === '503' || error.message?.includes('service')) {
        console.warn('Supabase service unavailable for profile fetch');
        return NextResponse.json({ profile: null, warning: 'Service temporarily unavailable' });
      }
      console.error('Error fetching profile:', error);
    }

    // If profile not found or doesn't have name, try to get from auth.users
    let userMetadata: Record<string, unknown> | null = null;
    if (!profile?.name) {
      try {
        const { data: authData } = await supabase.auth.admin.getUserById(userId);
        userMetadata = authData?.user?.user_metadata || null;
      } catch (err) {
        console.error('Error fetching auth user:', err);
      }
    }

    // If profile exists, return it; otherwise try to get from auth metadata
    if (profile) {
      // If profile doesn't have name but we have userMetadata, add the name
      if (!profile.name && userMetadata) {
        return NextResponse.json({
          profile: {
            ...profile,
            name: (userMetadata.name as string) || profile.name,
            avatar_url: profile.avatar_url || (userMetadata.avatar_url as string)
          }
        });
      }
      return NextResponse.json({ profile });
    }

    // If no profile, try to return auth metadata
    if (userMetadata) {
      return NextResponse.json({
        profile: {
          id: userId,
          name: (userMetadata.name as string),
          email: userMetadata.email as string,
          avatar_url: userMetadata.avatar_url as string,
          role: 'user'
        }
      });
    }

    // Profile not found and no auth metadata
    return NextResponse.json(
      { error: 'Profile not found', profile: null },
      { status: 404 }
    );
  } catch (error: unknown) {
    console.error('Error in get-profile API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage, profile: null, profiles: [] },
      { status: 500 }
    );
  }
}
