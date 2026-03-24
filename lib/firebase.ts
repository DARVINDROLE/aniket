'use client';

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, Messaging, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyDW3TNGKi7enWPBEvMyr-uZg-KfMcLl9ks",
  authDomain: "tipash-notifications.firebaseapp.com",
  projectId: "tipash-notifications",
  storageBucket: "tipash-notifications.firebasestorage.app",
  messagingSenderId: "906241882870",
  appId: "1:906241882870:web:d1eac2ea97181daa188ad7"
};

// Initialize Firebase only on client side
let app: FirebaseApp | undefined;
let messaging: Messaging | undefined;

export const initializeFirebase = () => {
  if (typeof window !== 'undefined' && !getApps().length) {
    try {
      app = initializeApp(firebaseConfig);
      console.log('Firebase initialized successfully');
    } catch (error) {
      console.error('Error initializing Firebase:', error);
    }
  }
  return app;
};

export const getFirebaseMessaging = (): Messaging | undefined => {
  if (typeof window === 'undefined') return undefined;
  
  if (!messaging && app) {
    try {
      messaging = getMessaging(app);
    } catch (error) {
      console.error('Error getting messaging:', error);
    }
  }
  return messaging;
};

export const requestNotificationPermission = async (): Promise<string | null> => {
  if (typeof window === 'undefined') return null;
  
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted');
      
      const messaging = getFirebaseMessaging();
      if (messaging) {
        const token = await getToken(messaging, {
          vapidKey: 'BILj9GdkEg4M7QE9TVr3WPcH8eIerk1f5GykiP1IVpcx8l1ASL59S4rlNp0e-OnxDHm3WKmu62TXZOaP-Ajyglg'
        });
        console.log('FCM Token:', token);
        return token;
      }
    }
    console.log('Notification permission denied or not available');
    return null;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

export const onForegroundMessage = (callback: (payload: unknown) => void) => {
  const messaging = getFirebaseMessaging();
  if (messaging) {
    return onMessage(messaging, callback);
  }
  return () => {};
};

export { app, messaging };
