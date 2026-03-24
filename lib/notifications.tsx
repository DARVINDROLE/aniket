'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useMemo } from 'react';
import { initializeFirebase, requestNotificationPermission, onForegroundMessage } from '@/lib/firebase';
import { supabase } from '@/lib/supabase';

interface NotificationContextType {
  fcmToken: string | null;
  isNotificationEnabled: boolean;
  requestPermission: () => Promise<string | null>;
  playCallRingtone: () => void;
  stopCallRingtone: () => void;
  playMessageSound: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Audio for call ringtone
let callAudio: HTMLAudioElement | null = null;
// Audio for message notification
let messageAudio: HTMLAudioElement | null = null;

// Preload audio files for immediate playback
let callAudioPreloaded: HTMLAudioElement | null = null;
let messageAudioPreloaded: HTMLAudioElement | null = null;

// Preload audio on client side
if (typeof window !== 'undefined') {
  callAudioPreloaded = new Audio('/ringtone.mp3');
  messageAudioPreloaded = new Audio('/message-sound.mp3');
  // Set to low volume to preload
  callAudioPreloaded.volume = 0;
  messageAudioPreloaded.volume = 0;
  // Try to load
  callAudioPreloaded.load();
  messageAudioPreloaded.load();
}

// Play call ringtone function
const playCallRingtoneFn = () => {
  if (typeof window === 'undefined') return;
  
  // If already playing, don't start another one
  if (callAudio && !callAudio.paused) return;

  try {
    // Stop any existing audio
    if (callAudio) {
      callAudio.pause();
      callAudio.currentTime = 0;
    }
    
    // Use preloaded audio or create new
    callAudio = new Audio('/ringtone.mp3');
    callAudio.loop = true;
    callAudio.volume = 1;
    
    // Try to play
    const playPromise = callAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log('Could not play ringtone:', error);
      });
    }
  } catch (error) {
    console.error('Error playing ringtone:', error);
  }
};

// Stop call ringtone function
const stopCallRingtoneFn = () => {
  if (callAudio) {
    callAudio.pause();
    callAudio.currentTime = 0;
    callAudio = null;
  }
};

// Play message notification sound function
const playMessageSoundFn = () => {
  if (typeof window === 'undefined') return;
  
  try {
    if (messageAudio) {
      messageAudio.pause();
      messageAudio.currentTime = 0;
    }
    
    messageAudio = new Audio('/message-sound.mp3');
    messageAudio.volume = 0.5;
    
    const playPromise = messageAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log('Could not play message sound:', error);
        // Try with different format
        messageAudio = new Audio('/message-sound.mp3.mpeg');
        messageAudio.volume = 0.5;
        messageAudio.play().catch(e => console.log('Fallback also failed:', e));
      });
    }
  } catch (error) {
    console.error('Error playing message sound:', error);
  }
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Firebase on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      initializeFirebase();
      // Use requestAnimationFrame to avoid sync state update in effect
      requestAnimationFrame(() => {
        setIsInitialized(true);
      });
    }
  }, []);

  // Request notification permission and get token
  const requestPermission = useCallback(async (): Promise<string | null> => {
    if (typeof window === 'undefined') return null;

    try {
      const token = await requestNotificationPermission();
      if (token) {
        setFcmToken(token);
        setIsNotificationEnabled(true);
        
        // Save token to database if user is logged in
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Store the FCM token in profiles table
          await supabase
            .from('profiles')
            .upsert({ 
              id: user.id, 
              fcm_token: token,
              notification_enabled: true
            });
        }
        
        return token;
      }
      return null;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return null;
    }
  }, []);

  // Listen for foreground messages
  useEffect(() => {
    if (!isInitialized || typeof window === 'undefined') return;

    const unsubscribe = onForegroundMessage((payload: unknown) => {
      console.log('Foreground message received:', payload);
      
      const payloadData = payload as { data?: { type?: string } };
      // Play sound based on notification type
      const notificationType = payloadData?.data?.type;
      if (notificationType === 'call') {
        playCallRingtoneFn();
      } else if (notificationType === 'message') {
        playMessageSoundFn();
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isInitialized]);

  const contextValue = useMemo(() => ({
    fcmToken,
    isNotificationEnabled,
    requestPermission,
    playCallRingtone: playCallRingtoneFn,
    stopCallRingtone: stopCallRingtoneFn,
    playMessageSound: playMessageSoundFn
  }), [fcmToken, isNotificationEnabled, requestPermission]);

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
