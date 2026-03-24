/**
 * Production-Grade Supabase Middleware Client
 * 
 * This file provides the Supabase client for Next.js Middleware.
 * Used for authentication checks and route protection at the edge.
 * 
 * Key Features:
 * - Edge runtime compatible
 * - Fast authentication checks
 * - Session refresh handling
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  // This function refreshes the session if it's expired
  // Important for maintaining auth state across requests
  
  const supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Refresh the session if it's expired
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    // Session error - user is not authenticated
    console.error('Middleware auth error:', error.message)
  }

  // Add user info to headers for server components
  if (user) {
    supabaseResponse.headers.set('x-user-id', user.id)
    supabaseResponse.headers.set('x-user-email', user.email || '')
  }

  return supabaseResponse
}

/**
 * Helper function to check if user is authenticated in middleware
 */
export async function getUserFromRequest(request: NextRequest) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll() {
          // No-op for read-only operations
        },
      },
    }
  )

  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    return null
  }
  
  return user
}

/**
 * Protected route checker for middleware
 */
export function isProtectedRoute(pathname: string): boolean {
  const protectedPaths = [
    '/checkout',
    '/orders',
    '/profile',
    '/wishlist',
    '/cart',
    '/admin',
  ]

  return protectedPaths.some((path) => pathname.startsWith(path))
}

/**
 * Public routes that don't require authentication
 */
export function isPublicRoute(pathname: string): boolean {
  const publicPaths = [
    '/',
    '/signin',
    '/signup',
    '/auth/callback',
    '/api/auth/callback',
    '/about',
    '/contact',
    '/collections',
    '/earrings',
    '/necklaces',
    '/rings',
    '/bracelets',
    '/mangalsutra',
    '/mens',
    '/best-seller',
    '/new-arrivals',
    '/premium',
    '/returns',
    '/shipping-info',
    '/size-guide',
    '/sustainability',
    '/craftsmanship',
    '/faq',
    '/_next',
    '/favicon.ico',
    '/api',
  ]

  return publicPaths.some((path) => pathname.startsWith(path))
}
