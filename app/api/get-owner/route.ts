import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();

    console.log('Querying profiles for owner...');
    
    // Get the owner user - use only name column (not full_name)
    const { data: owner, error } = await supabase
      .from('profiles')
      .select('id, name, avatar_url, role, email')
      .eq('role', 'owner')
      .single();

    console.log('Owner query result:', { owner, error });
    
    if (error) {
      console.error('Error getting owner:', error);
      
      // Fallback: get first user as owner
      const { data: fallbackOwner, error: fallbackError } = await supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .limit(1)
        .single();
      
      if (fallbackError || !fallbackOwner) {
        return NextResponse.json(
          { error: error.message, owner: null },
          { status: 500 }
        );
      }
      
      return NextResponse.json({ 
        owner: {
          id: fallbackOwner.id,
          name: fallbackOwner.name || 'Tipash Luxuries Team',
          avatar_url: fallbackOwner.avatar_url
        }
      });
    }

    if (!owner) {
      console.log('No owner found in profiles');
      
      // Fallback: get first user as owner
      const { data: fallbackOwner } = await supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .limit(1)
        .single();
      
      if (!fallbackOwner) {
        return NextResponse.json(
          { error: 'No owner found', owner: null },
          { status: 404 }
        );
      }
      
      return NextResponse.json({ 
        owner: {
          id: fallbackOwner.id,
          name: fallbackOwner.name || 'Tipash Luxuries Team',
          avatar_url: fallbackOwner.avatar_url
        }
      });
    }

    return NextResponse.json({ 
      owner: {
        id: owner.id,
        name: owner.name || 'Tipash Luxuries Team',
        avatar_url: owner.avatar_url,
        email: owner.email
      }
    });
  } catch (error: unknown) {
    console.error('Error getting owner:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage, owner: null },
      { status: 500 }
    );
  }
}
