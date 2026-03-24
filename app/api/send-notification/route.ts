import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

// Firebase credentials from environment
const FIREBASE_PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const FIREBASE_PRIVATE_KEY = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const FIREBASE_CLIENT_EMAIL = process.env.FIREBASE_CLIENT_EMAIL;

export async function POST(request: NextRequest) {
  try {
    const { title, body, type, data, targetUserId, targetRole } = await request.json();

    if (!title || !body) {
      return NextResponse.json(
        { error: 'Title and body are required' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Determine who to send notification to
    let userIds: string[] = [];

    if (targetUserId) {
      // Send to specific user
      userIds = [targetUserId];
    } else if (targetRole) {
      // Send to all users with a specific role
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, fcm_token, notification_enabled')
        .eq('role', targetRole)
        .eq('notification_enabled', true)
        .not('fcm_token', 'is', null);

      if (profileError) {
        console.error('Error fetching profiles:', profileError);
        return NextResponse.json(
          { error: profileError.message },
          { status: 500 }
        );
      }

      userIds = profiles?.map(p => p.id) || [];
    } else {
      // Send to all users with FCM tokens
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, fcm_token, notification_enabled')
        .eq('notification_enabled', true)
        .not('fcm_token', 'is', null);

      if (profileError) {
        console.error('Error fetching profiles:', profileError);
        return NextResponse.json(
          { error: profileError.message },
          { status: 500 }
        );
      }

      userIds = profiles?.map(p => p.id) || [];
    }

    if (userIds.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'No users with notifications enabled',
        sent: 0 
      });
    }

    // Get FCM tokens for all target users
    const { data: userProfiles, error: tokenError } = await supabase
      .from('profiles')
      .select('id, fcm_token')
      .in('id', userIds)
      .not('fcm_token', 'is', null)
      .eq('notification_enabled', true);

    if (tokenError) {
      console.error('Error fetching FCM tokens:', tokenError);
      return NextResponse.json(
        { error: tokenError.message },
        { status: 500 }
      );
    }

    const fcmTokens = userProfiles?.filter(p => p.fcm_token).map(p => p.fcm_token) || [];

    if (fcmTokens.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'No FCM tokens found for targets',
        sent: 0 
      });
    }

    // Send push notifications via FCM
    let sentCount = 0;
    
    if (FIREBASE_PROJECT_ID && FIREBASE_PRIVATE_KEY && FIREBASE_CLIENT_EMAIL) {
      // Get access token
      const accessToken = await getAccessToken();
      
      if (accessToken) {
        // Send to each FCM token
        for (const token of fcmTokens) {
          try {
            const response = await fetch(
              `https://fcm.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/messages:send`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${accessToken}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  message: {
                    token: token,
                    notification: {
                      title: title,
                      body: body,
                    },
                    data: {
                      type: type || 'general',
                      ...(data || {}),
                    },
                    webpush: {
                      notification: {
                        icon: '/icon.png',
                        badge: '/icon.png',
                      },
                      fcmOptions: {
                        link: type === 'chat' ? '/admin/chat' : '/',
                      },
                    },
                  },
                }),
              }
            );

            if (response.ok) {
              sentCount++;
            } else {
              const errorData = await response.json();
              console.error('FCM send error:', errorData);
            }
          } catch (error) {
            console.error('Error sending to token:', token, error);
          }
        }
      }
    }

    // Log notification in database
    await supabase.from('notifications').insert({
      title,
      message: body,
      type: type || 'general',
      user_id: targetUserId || null,
      is_read: false,
    });

    return NextResponse.json({ 
      success: true, 
      sent: sentCount,
      total: fcmTokens.length 
    });
  } catch (error: unknown) {
    console.error('Error in send-notification API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

async function getAccessToken(): Promise<string | null> {
  try {
    if (!FIREBASE_PRIVATE_KEY || !FIREBASE_CLIENT_EMAIL) {
      console.error('Missing Firebase credentials');
      return null;
    }
    
    // Use dynamic import to avoid top-level require issues
    const jwt = await import('jsonwebtoken');
    
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iss: FIREBASE_CLIENT_EMAIL,
      sub: FIREBASE_CLIENT_EMAIL,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
    };

    const signedJwt = jwt.default.sign(payload, FIREBASE_PRIVATE_KEY as string, { algorithm: 'RS256' });

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: signedJwt,
      }),
    });

    const data = await response.json();
    return data.access_token || null;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}
