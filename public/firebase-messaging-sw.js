// Give the service worker access to the Firebase Messaging API.
// Make sure you don't import firebase here - firebase SDKs should be loaded from CDN in production

// Cache version
const CACHE_VERSION = 'tipash-v1';

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[firebase-messaging-sw] Service Worker installing.');
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[firebase-messaging-sw] Service Worker activating.');
  event.waitUntil(clients.claim());
});

// Handle background push messages
self.addEventListener('push', function(event) {
  console.log('[firebase-messaging-sw] Push received.', event);
  
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = {
        title: 'Tipash Luxuries',
        body: event.data.text() || 'New notification'
      };
    }
  }

  const title = data.title || 'Tipash Luxuries';
  const options = {
    body: data.body || 'You have a new notification',
    icon: '/icon.png',
    badge: '/icon.png',
    tag: data.tag || 'tipash-notification',
    data: data.data || {},
    actions: data.actions || [],
    vibrate: [100, 50, 100],
    requireInteraction: data.requireInteraction || false,
    renotify: true
  };

  // Handle call notifications specially
  if (data.type === 'call') {
    options.requireInteraction = true;
    options.vibrate = [200, 100, 200, 100, 200];
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', function(event) {
  console.log('[firebase-messaging-sw] Notification click:', event);
  
  const notification = event.notification;
  const data = notification.data || {};
  
  event.notification.close();

  // Handle call notification click
  if (data.type === 'call') {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(function(clientList) {
          // If a window is already open, focus it
          for (const client of clientList) {
            if (client.url.includes('premium/chat') && 'focus' in client) {
              return client.focus();
            }
          }
          // Otherwise, open the chat page
          if (clients.openWindow) {
            return clients.openWindow('/premium/chat');
          }
        })
    );
    return;
  }

  // Handle message notification click
  if (data.type === 'message') {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(function(clientList) {
          for (const client of clientList) {
            if (client.url.includes('premium/chat') && 'focus' in client) {
              return client.focus();
            }
          }
          if (clients.openWindow) {
            return clients.openWindow('/premium/chat');
          }
        })
    );
    return;
  }

  // Default click behavior - open the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function(clientList) {
        // If a window is already open, focus it
        if (clientList.length > 0) {
          return clientList[0].focus();
        }
        // Otherwise, open the homepage
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
  );
});

// Handle notification close
self.addEventListener('notificationclose', function(event) {
  console.log('[firebase-messaging-sw] Notification closed:', event);
});
