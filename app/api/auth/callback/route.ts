/**
 * Production-Grade Auth Callback Route Handler
 * 
 * This handles the OAuth callback from Supabase.
 * It processes the authorization code and exchanges it for a session.
 * 
 * Key Features:
 * - Server-side session handling
 * - Proper error handling
 * - Profile creation for new users
 * - Mobile Safari compatible
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') ?? '/'

  if (code) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              // Set cookies with extended expiry for session persistence
              cookieStore.set(name, value, {
                ...options,
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: '/',
              })
            })
          },
        },
      }
    )

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Ensure user profile exists
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
            role: 'user',
          }, {
            onConflict: 'id',
          })

        if (profileError) {
          console.error('Profile upsert error:', profileError)
        }
      }

      // Redirect to the original destination or home
      return NextResponse.redirect(new URL(next, request.url))
    }
  }

  // Return the user to an error page with details
  console.error('Auth callback error:', requestUrl.searchParams.get('error_description'))
  return NextResponse.redirect(new URL('/signin?error=auth_callback_failed', request.url))
}
