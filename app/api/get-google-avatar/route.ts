import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { accessToken } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'No access token provided' },
        { status: 400 }
      );
    }

    // Fetch user info from Google's userinfo endpoint
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.error('Google API error:', response.status, await response.text());
      return NextResponse.json(
        { error: 'Failed to fetch Google user info' },
        { status: response.status }
      );
    }

    const userInfo = await response.json();

    return NextResponse.json({
      picture: userInfo.picture,
      name: userInfo.name,
      email: userInfo.email,
    });
  } catch (error) {
    console.error('Error fetching Google avatar:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
