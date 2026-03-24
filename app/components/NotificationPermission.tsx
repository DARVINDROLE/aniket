'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, Check } from 'lucide-react';
import { useNotifications } from '@/lib/notifications';
import { useAuth } from '@/lib/auth-context';

interface NotificationPermissionProps {
  variant?: 'button' | 'inline';
}

export default function NotificationPermission({ variant = 'button' }: NotificationPermissionProps) {
  const { requestPermission, isNotificationEnabled, fcmToken } = useNotifications();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Check if permission was already granted
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        requestPermission();
      }
    }
  }, []);

  const handleEnableNotifications = async () => {
    setIsLoading(true);
    try {
      const token = await requestPermission();
      if (token && user) {
        // Save token to database
        setIsSaving(true);
        await fetch('/api/fcm-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
            userId: user.id,
            enabled: true
          })
        });
        setIsSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show if already enabled
  if (isNotificationEnabled && fcmToken) {
    return null;
  }

  if (variant === 'inline') {
    return (
      <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <Bell className="w-5 h-5 text-amber-600" />
        <span className="text-sm text-amber-800 flex-1">
          Enable notifications to receive alerts for messages and calls
        </span>
        <button
          onClick={handleEnableNotifications}
          disabled={isLoading || isSaving}
          className="px-3 py-1 text-sm bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50"
        >
          {isLoading || isSaving ? 'Enabling...' : 'Enable'}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleEnableNotifications}
      disabled={isLoading || isSaving}
      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50 shadow-md"
    >
      {isLoading || isSaving ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Enabling...</span>
        </>
      ) : saved ? (
        <>
          <Check className="w-4 h-4" />
          <span>Enabled!</span>
        </>
      ) : (
        <>
          <Bell className="w-4 h-4" />
          <span>Enable Notifications</span>
        </>
      )}
    </button>
  );
}
