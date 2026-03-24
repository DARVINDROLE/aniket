'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

const getBaseUrl = () => {
  if (typeof globalThis !== 'undefined' && globalThis.window) {
    const { protocol, hostname } = globalThis.location;
    // For local dev, we might be using a separate socket server on 3002
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `${protocol}//${hostname}:3002`;
    }
    // For production, default to the same origin (integrated server)
    return `${protocol}//${hostname}`;
  }
  return 'http://localhost:3002';
};

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || getBaseUrl();

export const getSocket = (): Socket => {
  if (!socket) {
    console.log('[SOCKET] Attempting connection to:', SOCKET_URL);
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      withCredentials: true,
    });

    socket.on('connect', () => {
        console.log('[SOCKET] Connected with ID:', socket?.id);
    });
    socket.on('disconnect', (reason) => {
        console.warn('[SOCKET] Disconnected:', reason);
    });
    socket.on('connect_error', (error) => {
        console.error('[SOCKET] Connection Error:', error);
    });

    // ── Keep-alive ping ────────────────────────────────────────────────────
    // Prevents Render.com free-tier cold starts by pinging the signaling
    // server's /ping HTTP endpoint every 4 minutes from the browser.
    // This is the client-side complement to the server's /health route.
    const KEEP_ALIVE_MS = 4 * 60 * 1000; // 4 minutes
    let keepAliveTimer: ReturnType<typeof setInterval> | null = null;

    const startKeepAlive = () => {
      if (keepAliveTimer) return; // already running
      keepAliveTimer = setInterval(() => {
        // Use the socket server's HTTP base URL for the /ping route
        const pingUrl = SOCKET_URL.replace(/\/$/, '') + '/ping';
        fetch(pingUrl, { method: 'GET', mode: 'no-cors' }).catch(() => {
          // Silently ignore — network may be offline temporarily
        });
      }, KEEP_ALIVE_MS);
    };

    const stopKeepAlive = () => {
      if (keepAliveTimer) { clearInterval(keepAliveTimer); keepAliveTimer = null; }
    };

    socket.on('connect', startKeepAlive);
    socket.on('disconnect', stopKeepAlive);
    // Start immediately if already connected
    if (socket.connected) startKeepAlive();
  }
  return socket;
};

// --- TYPES ---
export interface ChatMessageData {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: string;
  type: 'text' | 'image' | 'file';
}

export interface TypingData {
  roomId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}

export interface IncomingCallSignalData {
  callerId: string;
  callerName: string;
  roomId: string;
}

export interface CallAcceptSignalData {
  roomId: string;
  adminId: string;
  callerId: string;
}

// --- AUTH / IDENTITY ---
export const registerUser = (userId: string, isAdmin = false): void => {
  const s = getSocket();
  console.log(`[SOCKET] Registering user ${userId} (isAdmin: ${isAdmin})`);
  s.emit('register', { userId, isAdmin });
};

// --- CHAT SYSTEM ---
export const joinChatRoom = (roomId: string, userId: string, userName: string): void => {
  const s = getSocket();
  s.emit('join-room', { roomId, userId, userName });
};

export const sendChatMessage = (roomId: string, message: ChatMessageData): void => {
  const s = getSocket();
  s.emit('chat-message', { roomId, message });
};

export const sendTypingIndicator = (roomId: string, userId: string, userName: string, isTyping: boolean): void => {
  const s = getSocket();
  s.emit('typing', { roomId, userId, userName, isTyping });
};

export const onNewChatMessage = (callback: (message: ChatMessageData) => void): void => {
  const s = getSocket();
  s.on('new-chat-message', callback);
};

export const onUserTyping = (callback: (data: TypingData) => void): void => {
  const s = getSocket();
  s.on('user-typing', callback);
};

export const removeChatListeners = (): void => {
  const s = getSocket();
  s.off('new-chat-message');
  s.off('user-typing');
};

// --- SIGNALING FOR CALLS ---
export const initiateCallSignal = (data: IncomingCallSignalData): void => {
  const s = getSocket();
  console.log('[SOCKET] Emitting incoming-video-call:', data);
  s.emit('incoming-video-call', data);
};

export const acceptCallSignal = (data: CallAcceptSignalData): void => {
  const s = getSocket();
  console.log('[SOCKET] Emitting video-accept-call:', data);
  s.emit('video-accept-call', data);
};

export const endCallSignal = (data: { readonly roomId: string }): void => {
  const s = getSocket();
  console.log('[SOCKET] Emitting end-video-call:', data);
  s.emit('end-video-call', data);
};

// --- CALL LISTENERS ---
export const onIncomingVideoCall = (callback: (data: IncomingCallSignalData) => void): void => {
  const s = getSocket();
  s.on('incoming-video-call', (data) => {
    console.log('[SOCKET] Received incoming-video-call:', data);
    callback(data);
  });
};

export const removeIncomingVideoCallListener = (): void => {
  const s = getSocket();
  s.off('incoming-video-call');
};

export const onVideoCallAccepted = (callback: (data: CallAcceptSignalData) => void): void => {
  const s = getSocket();
  s.on('video-call-accepted', (data) => {
    console.log('[SOCKET] Received video-call-accepted:', data);
    callback(data);
  });
};

export const removeVideoCallAcceptedListener = (): void => {
  const s = getSocket();
  s.off('video-call-accepted');
};
