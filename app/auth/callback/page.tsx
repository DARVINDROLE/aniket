'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

interface GoogleUserInfo {
  id: string;
  name: string;
  email: string;
  picture: string;
}

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Check for errors in URL params
        const urlParams = new URLSearchParams(window.location.search);
        const errorCode = urlParams.get('error_code');
        const errorDescription = urlParams.get('error_description');
        const errorParam = urlParams.get('error');
        
        if (errorCode || errorParam) {
          console.error('OAuth error:', errorCode, errorDescription);
          setStatus(`Authentication failed: ${errorDescription || 'Unknown error'}. Redirecting...`);
          setTimeout(() => router.push('/signin?error=oauth_failed'), 3000);
          return;
        }

        // Get the session - Supabase automatically handles the OAuth response
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback error:', error);
          setStatus('Authentication failed. Redirecting...');
          setTimeout(() => router.push('/signin?error=auth_failed'), 2000);
          return;
        }

        if (session) {
          // Debug: Log session info
          console.log('=== AUTH CALLBACK DEBUG ===');
          console.log('Provider:', session.user.app_metadata?.provider);
          console.log('Has provider_token:', !!session.provider_token);
          console.log('User ID:', session.user.id);
          console.log('User email:', session.user.email);
          
          // Try to fetch Google avatar if this is a Google OAuth login
          const provider = session.user.app_metadata?.provider;
          
          if (provider === 'google') {
            try {
              // Get the Google access token from provider_token
              const providerToken = session.provider_token;
              
              console.log('Provider token exists:', !!providerToken);
              
              if (providerToken) {
                // Fetch user info from Google's userinfo endpoint directly
                const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                  headers: {
                    Authorization: `Bearer ${providerToken}`,
                  },
                });

                console.log('Google API response status:', response.status);

                if (response.ok) {
                  const userInfo: GoogleUserInfo = await response.json();
                  console.log('Google user info:', userInfo);
                  
                  // Store avatar URL in localStorage
                  if (userInfo.picture) {
                    localStorage.setItem('google_avatar_url', userInfo.picture);
                    console.log('Saved avatar to localStorage:', userInfo.picture);
                  }
                  if (userInfo.name) {
                    localStorage.setItem('google_name', userInfo.name);
                  }
                } else {
                  console.error('Failed to fetch Google user info:', response.statusText);
                }
              }
            } catch (avatarError) {
              console.error('Error fetching Google avatar:', avatarError);
            }
          }

          // Ensure user profile exists in database
          try {
            const { data: existingProfile } = await supabase
              .from('profiles')
              .select('id')
              .eq('id', session.user.id)
              .single();
            
            if (!existingProfile) {
              // Create profile for the user
              await supabase.from('profiles').insert({
                id: session.user.id,
                email: session.user.email,
                name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
                role: 'user'
              });
              console.log('Created profile for OAuth user');
            }
          } catch (profileError) {
            console.error('Error ensuring profile:', profileError);
          }

          setStatus('Successfully signed in! Redirecting...');
          
          // Use a small delay then redirect to home
          setTimeout(() => {
            window.location.href = '/';
          }, 500);
        } else {
          // Check if there's a hash with access token (alternative session handling)
          const hash = window.location.hash;
          if (hash && hash.includes('access_token')) {
            // Session will be automatically set by Supabase's auth listener
            setStatus('Successfully signed in! Redirecting...');
            setTimeout(() => {
              window.location.href = '/';
            }, 500);
          } else {
            // No session found, redirect to sign in
            setStatus('No session found. Redirecting...');
            setTimeout(() => router.push('/signin?error=no_session'), 2000);
          }
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setStatus('An unexpected error occurred. Redirecting...');
        setTimeout(() => router.push('/signin?error=unexpected'), 2000);
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-amber-50 to-white">
      <div className="text-center">
        <Loader2 className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-900 mx-auto mb-4" />
        <p className="text-gray-700 font-medium">{status}</p>
        <p className="text-xs text-gray-500 mt-2">Check browser console for debug info</p>
      </div>
    </div>
  );
}
