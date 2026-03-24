/**
 * Production-Grade Supabase Server Client
 * 
 * This file provides server-side Supabase client for Next.js App Router.
 * Used in Server Components, Server Actions, and Route Handlers.
 * 
 * Key Features:
 * - Automatic cookie handling for SSR
 * - Proper session management
 * - Type-safe authentication
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from Server Component - handle gracefully
          }
        },
      },
    }
  )
}

/**
 * Admin Server Client (for privileged operations)
 * 
 * WARNING: This should ONLY be used in secure server-side contexts.
 * The SERVICE_ROLE_KEY has bypasses RLS - never expose it to the client!
 * 
 * Use cases:
 * - User management operations
 * - Batch operations
 * - Admin-only functionality
 * 
 * NEVER use this in client-side code or API routes that aren't protected!
 */
export async function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_SERVICE_ROLE_KEY environment variable. Set it in your environment (see .env.local / deployment settings).' 
    )
  }

  const { createClient: createSupabaseAdminClient } = await import('@supabase/supabase-js')
  
  return createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey, // Only available server-side
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

/**
 * Type-safe session getter for Server Components
 */
export async function getSession() {
  const supabase = await createClient()
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    console.error('Error getting session:', error)
    return null
  }
  
  return session
}

/**
 * Get current user in Server Components
 */
export async function getUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    console.error('Error getting user:', error)
    return null
  }
  
  return user
}

/**
 * Require authentication in Server Components
 * Redirects to signin if not authenticated
 */
export async function requireAuth() {
  const user = await getUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }
  
  return user
}
