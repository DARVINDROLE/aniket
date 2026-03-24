'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { getClient } from '@/lib/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isPremium: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error: Error | null; needsConfirmation?: boolean }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signInWithApple: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  checkPremiumStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  const supabase = getClient();

  // Check premium membership status
  const checkPremiumStatus = async () => {
    if (!user) {
      setTimeout(() => setIsPremium(false), 0);
      return;
    }

    try {
      // Use API route to bypass RLS policies
      const response = await fetch(`/api/check-premium?userId=${user.id}`);
      const data = await response.json();
      
      setTimeout(() => {
        if (data.isPremium) {
          setIsPremium(true);
        } else {
          setIsPremium(false);
        }
      }, 0);
    } catch (error) {
      console.error('Error checking premium status:', error);
      setTimeout(() => setIsPremium(false), 0);
    }
  };

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then((result: { data: { session: Session | null } }) => {
      const session = result.data.session ?? null;
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: authData } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => authData.subscription.unsubscribe();
  }, [supabase]);

  // Check premium status when user changes
  const checkPremiumStatusWithUser = useCallback(async (userId: string) => {
    try {
      // Use API route to bypass RLS policies
      const response = await fetch(`/api/check-premium?userId=${userId}`);
      const data = await response.json();
      
      setTimeout(() => {
        if (data.isPremium) {
          setIsPremium(true);
        } else {
          setIsPremium(false);
        }
      }, 0);
    } catch (error) {
      console.error('Error checking premium status:', error);
      setTimeout(() => setIsPremium(false), 0);
    }
  }, []);

  // Check premium status when user changes
  useEffect(() => {
    // Use setTimeout to debounce and avoid multiple rapid calls
    const timeoutId = setTimeout(() => {
      if (!user) {
        setIsPremium(false);
      } else {
        checkPremiumStatusWithUser(user.id);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [user, checkPremiumStatusWithUser]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string, name: string): Promise<{ error: Error | null; needsConfirmation?: boolean }> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) {
      return { error };
    }

    if (data.user) {
      if (data.session) {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', data.user.id)
          .single();
        
        if (!existingProfile) {
          await supabase.from('profiles').insert({
            id: data.user.id,
            email,
            name,
            role: 'user'
          });
        }
        return { error: null };
      } else {
        return { error: null, needsConfirmation: true };
      }
    }

    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  /**
   * Production-Grade Google Sign-In
   * 
   * This function handles:
   * - Mobile Safari compatibility (uses proper redirect URL)
   * - Production domain detection
   * - Consistent redirect handling across all browsers
   */
  const signInWithGoogle = async () => {
    try {
      // Get the base URL - works in both dev and production
      const getBaseUrl = () => {
        if (typeof window === 'undefined') return 'http://localhost:3000';
        
        // Check for production URL first
        const productionUrl = process.env.NEXT_PUBLIC_SITE_URL;
        if (productionUrl) return productionUrl;
        
        // For Vercel/other platforms
        if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
        
        // Fallback to current window location
        return window.location.origin;
      };

      const baseUrl = getBaseUrl();
      
      // Use consistent redirect URL format for all browsers
      // This is critical for mobile Safari compatibility
      const redirectUrl = `${baseUrl}/auth/callback`;
      
      console.log('Google Sign-In redirect URL:', redirectUrl);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          scopes: 'email profile openid',
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
          skipBrowserRedirect: false,
        },
      });

      return { error: error as Error | null };
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      return { error: err as Error };
    }
  };

  /**
   * Apple Sign-In
   * 
   * For iOS Safari reliability, Apple Sign-In is recommended alongside Google.
   * Configure in Supabase Dashboard > Authentication > Providers > Apple
   */
  const signInWithApple = async () => {
    try {
      const getBaseUrl = () => {
        if (typeof window === 'undefined') return 'http://localhost:3000';
        const productionUrl = process.env.NEXT_PUBLIC_SITE_URL;
        if (productionUrl) return productionUrl;
        if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
        return window.location.origin;
      };

      const baseUrl = getBaseUrl();
      const redirectUrl = `${baseUrl}/auth/callback`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: redirectUrl,
          scopes: 'email name',
        },
      });

      return { error: error as Error | null };
    } catch (err) {
      console.error('Apple Sign-In Error:', err);
      return { error: err as Error };
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      loading, 
      isPremium, 
      checkPremiumStatus, 
      signIn, 
      signUp, 
      signInWithGoogle,
      signInWithApple,
      signOut 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
