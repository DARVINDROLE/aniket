/* eslint-env node */
/* eslint-disable @typescript-eslint/no-require-imports */
const express = require('express');
const http = require('node:http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Keep-alive endpoints ──────────────────────────────────────────────────────
// Ping these from UptimeRobot / cron-job.org every 5 min to prevent Render sleep
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
app.get('/ping',   (_req, res) => res.send('pong'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      "https://tipash.vercel.app", 
      "https://tipash-luxuries.vercel.app",
      "https://tipashluxuries.com",
      "http://localhost:3000",
      "http://localhost:3001"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

let adminCount = 0;
// Global map to track active calls across all admin tabs
const activeRooms = new Map();
// ICE candidate queue: roomId -> [{candidate, fromSocketId}]
// Holds candidates from the caller until the admin joins the room.
const iceCandidatesQueue = new Map();

// Haven Architecture: Track multiple tabs per user natively
const userConnections = new Map();

function trackUserConnection(userId, socketId) {
  if (!userConnections.has(userId)) {
    userConnections.set(userId, new Set());
  }
  userConnections.get(userId).add(socketId);
}

function untrackUserConnection(userId, socketId) {
  const sockets = userConnections.get(userId);
  if (sockets) {
    sockets.delete(socketId);
    if (sockets.size === 0) {
      userConnections.delete(userId);
      return true; // Indicates this was the LAST connection for this user
    }
  }
  return false; // User still has other tabs open
}

io.on('connection', (socket) => {
  console.log(`🔌 New Connection: ${socket.id}`);

  socket.on('register', (data) => {
    const { userId, isAdmin } = data;
    socket.userId = userId;
    socket.isAdmin = isAdmin;
    
    // Haven Multi-tab check
    trackUserConnection(userId, socket.id);
    
    // In Socket.io, joining a room by userId effectively creates a broadcast channel to all of their tabs
    socket.join(userId);

    if (isAdmin) {
      socket.join('admins');
      adminCount++;
      console.log(`👑 ADMIN Registered: ${userId} (${socket.id}). Active Admins: ${adminCount}`);
    } else {
      console.log(`👤 USER Registered: ${userId} (${socket.id}). Tabs: ${userConnections.get(userId).size}`);
    }
  });

  socket.on('join-room', (data) => {
    const { roomId, userId, userName } = data;
    socket.join(roomId);
    console.log(`🏠 ${userName} (${userId}) joined chat room: ${roomId}`);
  });

  socket.on('join-video-room', (data) => {
    const { roomId, userName } = data;
    socket.join(roomId);
    console.log(`🎥 ${userName} joined video room: ${roomId}`);

    // Flush any ICE candidates that arrived before this peer joined
    const queued = iceCandidatesQueue.get(roomId);
    if (queued?.length) {
      for (const { candidate, fromSocketId } of queued) {
        if (fromSocketId !== socket.id) {
          socket.emit('video-ice-candidate', { roomId, candidate });
        }
      }
      iceCandidatesQueue.delete(roomId);
    }
  });

  socket.on('incoming-video-call', (data) => {
    console.log(`📡 SIGNAL: Incoming Call from ${data.callerName} (${data.callerId}) to Room: ${data.roomId}`);
    
    // Check if room is already active
    if (activeRooms.has(data.roomId)) {
      console.log(`⚠️ Room ${data.roomId} is already active, ignoring call request.`);
      return;
    }

    // 1. Send to all registered admins
    io.to('admins').emit('incoming-video-call', data);
    
    // 2. Fallback
    if (adminCount === 0) {
      socket.broadcast.emit('incoming-video-call', data);
    }
  });

  socket.on('video-accept-call', (data) => {
    const { roomId, adminId, callerId } = data;
    
    // Atomically check if someone already took this call
    if (activeRooms.has(roomId) && activeRooms.get(roomId).adminId !== adminId) {
      console.log(`🚫 CALL ALREADY TAKEN: Admin ${adminId} tried to join room ${roomId}`);
      socket.emit('call-already-taken', { roomId });
      return;
    }

    console.log(`✅ CALL ACCEPTED: Room ${roomId} by Admin ${adminId}`);
    activeRooms.set(roomId, { adminId, callerId });
    
    socket.join(roomId);
    
    // Notify all other admins to stop ringing
    io.to('admins').emit('call-taken', { roomId, adminId });
    
    // Alert the browser session (specifically the caller)
    io.to(roomId).emit('video-call-accepted', { roomId, adminId });
  });

  socket.on('video-offer', (data) => {
    socket.to(data.roomId).emit('video-offer', data);
  });

  socket.on('video-answer', (data) => {
    socket.to(data.roomId).emit('video-answer', data);
  });

  socket.on('video-ice-candidate', (data) => {
    const { roomId, candidate } = data;
    // Get all OTHER members of the room
    const roomSockets = io.sockets.adapter.rooms.get(roomId);
    const others = roomSockets
      ? [...roomSockets].filter(id => id !== socket.id)
      : [];

    if (others.length > 0) {
      // Someone is in the room — forward immediately
      socket.to(roomId).emit('video-ice-candidate', { roomId, candidate });
    } else {
      // No peer yet — queue it (max 60 per room to cap memory)
      if (!iceCandidatesQueue.has(roomId)) iceCandidatesQueue.set(roomId, []);
      const q = iceCandidatesQueue.get(roomId);
      if (q.length < 60) {
        q.push({ candidate, fromSocketId: socket.id });
        console.log(`[ICE] Queued candidate for room ${roomId} (total: ${q.length})`);
      }
    }
  });

  socket.on('end-video-call', (data) => {
    const { roomId } = data;
    console.log(`🚫 CALL ENDED: Room ${roomId}`);
    activeRooms.delete(roomId);
    iceCandidatesQueue.delete(roomId); // Clean up any queued candidates
    io.to(roomId).emit('video-call-ended', { roomId, reason: 'Call ended by remote peer' });
  });

  socket.on('disconnect', () => {
    // Haven Multi-tab check: only perform destructive cleanup if this is their LAST active tab
    const isLastTab = untrackUserConnection(socket.userId, socket.id);

    if (isLastTab) {
      // 🔥 Cleanup active rooms if this was an admin or caller who completely disconnected
      for (const [roomId, participants] of activeRooms.entries()) {
        if (participants.adminId === socket.userId || participants.callerId === socket.userId) {
          console.log(`🧹 CLEANUP: Participant ${socket.userId} fully disconnected. Clearing Room ${roomId}`);
          activeRooms.delete(roomId);
          io.to(roomId).emit('video-call-ended', { roomId, reason: 'Remote peer disconnected' });
        }
      }
    }

    if (socket.isAdmin) {
      adminCount = Math.max(0, adminCount - 1);
      console.log(`👑 ADMIN Disconnected: ${socket.id}. Active Admins: ${adminCount}`);
    } else {
      console.log(`🔌 Disconnected: ${socket.id}`);
    }
  });

  // --- CHAT MESSAGING ---
  socket.on('chat-message', (data) => {
    const { roomId, message } = data;
    io.to(roomId).emit('new-chat-message', message);
  });

  socket.on('typing', (data) => {
    const { roomId, userId, userName, isTyping } = data;
    socket.to(roomId).emit('user-typing', { roomId, userId, userName, isTyping });
  });
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Signaling Server running on port ${PORT}`);
});

// ── Stale ICE Queue GC (Haven pattern) ────────────────────────────────────────
// Clean up orphaned ICE candidate queues every 5 minutes.
// These accumulate when a caller disconnects before the peer joined the room.
setInterval(() => {
  let cleaned = 0;
  for (const roomId of iceCandidatesQueue.keys()) {
    // If the room has no active socket.io members, it's an orphan
    if (!io.sockets.adapter.rooms.get(roomId)) {
      iceCandidatesQueue.delete(roomId);
      cleaned++;
    }
  }
  if (cleaned > 0) {
    console.log(`🧹 [GC] Cleaned ${cleaned} orphaned ICE candidate queues`);
  }
}, 5 * 60 * 1000);
