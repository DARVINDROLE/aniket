/**
 * Production-Grade Supabase Browser Client
 * 
 * This file provides the browser-side Supabase client for Next.js App Router.
 * Used in Client Components, Context Providers, and browser utilities.
 * 
 * Key Features:
 * - Single instance pattern (prevents multiple client creation)
 * - Proper cookie handling for auth persistence
 * - Type-safe authentication
 */

import { createBrowserClient } from '@supabase/ssr'

// Use globalThis to prevent multiple instances across module reloads in development
declare global {
   
  var __supabaseClient: ReturnType<typeof createBrowserClient> | undefined
}

/**
 * Get or create the Supabase browser client
 * 
 * This implements the single instance pattern to prevent:
 * - Multiple cookie stores
 * - Hydration mismatches
 * - Memory leaks
 * - GoTrueClient multiple instance warnings
 */
function getBrowserClient() {
  if (globalThis.__supabaseClient) {
    return globalThis.__supabaseClient
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }

    // Build a retry-enabled fetch wrapper to handle transient Supabase outages
    const fetchWithRetry = async (input: string | URL | Request, init?: RequestInit) => {
      const maxAttempts = 3
      const baseDelayMs = 500

      // Ensure the Supabase API key is always provided (some runtimes strip headers)
      const headers = new Headers(init?.headers)
      if (!headers.has('apikey')) {
        headers.set('apikey', supabaseKey)
      }
      if (!headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${supabaseKey}`)
      }

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 30000)

          // If the caller provided a signal, abort this request when it aborts too
          if (init?.signal) {
            init.signal.addEventListener('abort', () => controller.abort(), { once: true })
          }

          const requestInit = {
            ...init,
            headers,
            signal: controller.signal,
          } as RequestInit

          // Some Supabase endpoints can return 503 for HEAD requests (some clients use HEAD for probing).
          // Convert HEAD -> GET for REST queries to avoid that issue.
          if (requestInit.method?.toUpperCase() === 'HEAD') {
            requestInit.method = 'GET'
          }

          const response = await fetch(input, requestInit)
          clearTimeout(timeoutId)

          // Retry on transient server errors
          if ([502, 503, 504].includes(response.status)) {
            const isLastAttempt = attempt === maxAttempts - 1
            if (!isLastAttempt) {
              const delay = baseDelayMs * (attempt + 1)
              await new Promise(res => setTimeout(res, delay))
              continue
            }
          }

          return response
        } catch (error: unknown) {
          // Abort error should propagate
          if (error instanceof Error && error.name === 'AbortError') {
            throw error
          }

          const isNetworkError =
            error instanceof Error &&
            (error.message.includes('Failed to fetch') ||
              error.message.includes('NetworkError') ||
              error.message.includes('net::ERR') ||
              error.message.includes('upstream connect error'))

          if (isNetworkError && attempt < maxAttempts - 1) {
            const delay = baseDelayMs * (attempt + 1)
            await new Promise(res => setTimeout(res, delay))
            continue
          }

          throw error
        }
      }

      // Should never reach here
      throw new Error('Failed to fetch from Supabase after retries')
    }

    globalThis.__supabaseClient = createBrowserClient(
      supabaseUrl,
      supabaseKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'sb-flcgpqykrhcxjoccchzc-auth-token',
        },
        global: {
          // Use retrying fetch implementation to reduce transient errors
          fetch: fetchWithRetry,
        },
      }
    )
  } catch (error) {
    console.error('Failed to create Supabase client:', error)
    return null
  }

  return globalThis.__supabaseClient
}

// Export functions after definition to prevent initialization errors
export function getClient() {
  return getBrowserClient()
}

// Type for Supabase query result
interface SupabaseQueryResult<T> {
  data: T | null
  error: Error | null
}

// Extended error type for Supabase
interface SupabaseError extends Error {
  code?: string
}

/**
 * Retry wrapper for Supabase queries to handle network errors, CORS, and 522 timeouts
 * Returns the same result structure as the original query
 */
export async function withRetry<T>(
  queryFn: () => Promise<SupabaseQueryResult<T>>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<SupabaseQueryResult<T>> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const result = await queryFn();
      
      // Check for network errors that should trigger a retry
      if (result.error) {
        const errorMessage = result.error.message || '';
        const supabaseError = result.error as SupabaseError;
        const errorCode = supabaseError.code || '';
        
        // Retry on these error types
        const shouldRetry = 
          errorCode === '503' || 
          errorCode === '502' ||
          errorCode === '504' ||
          errorMessage.includes('service unavailable') ||
          errorMessage.includes('timeout') ||
          errorMessage.includes('network') ||
          errorMessage.includes('fetch failed');
        
        if (shouldRetry) {
          console.warn(`[Supabase] Retry ${attempt + 1}/${maxRetries} due to: ${errorMessage}`);
          lastError = result.error;
          await new Promise(resolve => setTimeout(resolve, delayMs * (attempt + 1)));
          continue;
        }
      }
      
      return result;
    } catch (err: unknown) {
      // Catch network errors (CORS, 522, etc.)
      const errorMessage = err instanceof Error ? err.message : String(err);
      const isNetworkError = 
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError') ||
        errorMessage.includes('Network request failed') ||
        errorMessage.includes('CORS') ||
        errorMessage.includes('net::ERR');
      
      if (isNetworkError && attempt < maxRetries - 1) {
        console.warn(`[Supabase] Network error, retry ${attempt + 1}/${maxRetries}: ${errorMessage}`);
        lastError = err instanceof Error ? err : new Error(String(err));
        await new Promise(resolve => setTimeout(resolve, delayMs * (attempt + 1)));
        continue;
      }
      
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
  
  // All retries exhausted
  console.error('[Supabase] All retries exhausted:', lastError);
  return { data: null, error: lastError };
}

/**
 * Alias for getClient() - for backwards compatibility
 * This creates the client immediately on import
 */
export const supabase = getBrowserClient()

/**
 * Type definitions for better TypeScript support
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string | null
          role: 'user' | 'owner' | 'admin'
          avatar_url: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          role?: 'user' | 'owner' | 'admin'
          avatar_url?: string | null
          phone?: string | null
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          role?: 'user' | 'owner' | 'admin'
          avatar_url?: string | null
          phone?: string | null
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          total: number
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          shipping_address: Record<string, unknown>
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          total: number
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          shipping_address: Record<string, unknown>
        }
        Update: {
          total?: number
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          shipping_address?: Record<string, unknown>
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: number
          product_name: string
          product_price: number
          product_image: string
          quantity: number
          created_at: string
        }
        Insert: {
          order_id: string
          product_id: number
          product_name: string
          product_price: number
          product_image: string
          quantity: number
        }
        Update: {
          quantity?: number
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: number
          quantity: number
          created_at: string
        }
        Insert: {
          user_id: string
          product_id: number
          quantity: number
        }
        Update: {
          quantity?: number
        }
      }
      wishlist_items: {
        Row: {
          id: string
          user_id: string
          product_id: number
          created_at: string
        }
        Insert: {
          user_id: string
          product_id: number
        }
        Update: never
      }
      premium_memberships: {
        Row: {
          id: string
          user_id: string
          is_active: boolean
          start_date: string
          expiry_date: string
          created_at: string
        }
        Insert: {
          user_id: string
          is_active?: boolean
          start_date: string
          expiry_date: string
        }
        Update: {
          is_active?: boolean
          expiry_date?: string
        }
      }
    }
  }
}
