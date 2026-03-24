'use client';

import { AuthProvider } from '@/lib/auth-context';
import { NotificationProvider } from '@/lib/notifications';
import { VideoCallProvider } from '@/components/providers/VideoCallProvider';
import { useEffect } from 'react';

export function Providers({ children }: { readonly children: React.ReactNode }) {

  // Global error handler for JavaScript runtime errors
  useEffect(() => {
    // Monkey-patch fetch to ensure Supabase requests always include an API key.
    // Some environments / network layers can strip headers (causing "No API key found" errors).
    if (globalThis.window !== undefined) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (supabaseUrl && supabaseKey) {
        const originalFetch = globalThis.window.fetch.bind(globalThis.window);

      const patchedFetch: typeof globalThis.window.fetch = async (input, init) => {
        try {
          let url = '';
          if (typeof input === 'string') {
            url = input;
          } else if (input instanceof Request) {
            url = input.url;
          } else if (input instanceof URL) {
            url = input.toString();
          } else {
            url = String(input);
          }
          
          const shouldPatch = url.startsWith(supabaseUrl);

          if (shouldPatch) {
            const headers = new Headers(init?.headers);
            if (!headers.has('apikey')) {
              headers.set('apikey', supabaseKey);
            }
            if (!headers.has('Authorization')) {
              headers.set('Authorization', `Bearer ${supabaseKey}`);
            }

            return originalFetch(url, {
              ...init,
              headers,
            });
          }
        } catch (err) {
          // If patching fails, fall back to default fetch behavior
          console.warn('Supabase fetch patch failed:', err);
        }

        return originalFetch(input, init);
      };

      globalThis.window.fetch = patchedFetch;
      }
    }

    // Global error handler
    const handleError = (event: ErrorEvent) => {
      // Log the error
      console.warn('JavaScript error caught:', event.message);
      
      // Check for the specific error pattern
      if (event.message.includes("Cannot access '") &&
          event.message.includes('before initialization')) {
        // Prevent default to stop the error from crashing the page
        event.preventDefault();
        console.log('Module loading issue - error handled gracefully');
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.warn('Unhandled promise rejection:', event.reason);
      
      // Handle network errors gracefully
      const reason = event.reason;
      if (reason && typeof reason === 'object') {
        const message = reason.message || '';
        const status = (reason as { status?: number; statusCode?: number }).status || (reason as { status?: number; statusCode?: number }).statusCode;
        
        // Skip common non-critical errors
        if (
          status === 503 ||
          status === 522 ||
          status === 403 ||
          message.includes('Failed to fetch') ||
          message.includes('NetworkError') ||
          message.includes('net::ERR') ||
          message.includes('CORS')
        ) {
          console.log('Network/Supabase error handled gracefully:', status || message);
          event.preventDefault();
          return;
        }
      }
      
      event.preventDefault();
    };

    globalThis.window.addEventListener('error', handleError);
    globalThis.window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      globalThis.window.removeEventListener('error', handleError);
      globalThis.window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return (
    <AuthProvider>
      <NotificationProvider>
        <VideoCallProvider>
          {children}
        </VideoCallProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
