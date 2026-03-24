// Custom server that combines Next.js and Socket.io
import { createServer } from 'node:http';
import { parse, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

import next from 'next';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = Number.parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();
const server = createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = parsedUrl.pathname;
      
      // Handle manifest.json with proper headers
      if (pathname === '/manifest.json') {
        const manifestPath = join(__dirname, 'public', 'manifest.json');
        if (existsSync(manifestPath)) {
          const manifestContent = readFileSync(manifestPath, 'utf8');
          res.setHeader('Content-Type', 'application/manifest+json');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.statusCode = 200;
          res.end(manifestContent);
          return;
        }
      }
      
      await handle(req, res, parse(req.url, true)); // Next.js still requires the old URL object in handle()
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Create Socket.io server with CORS
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Store connected users and their socket IDs
  const users = new Map(); // userId -> socketId
  const socketToUser = new Map(); // socketId -> userId
  const rooms = new Map(); // roomId -> Set of socketIds
  const iceCandidateQueue = new Map(); // roomId -> [{ candidate, fromSocketId }]
  let adminSocket = null;

  console.log('🚀 Socket.io server starting...');

  io.on('connection', (socket) => {
    console.log(`📱 User connected: ${socket.id}`);

    // User registers with their ID
    socket.on('register', (data) => {
      const { userId, isAdmin } = data;
      users.set(userId, socket.id);
      socketToUser.set(socket.id, userId);
      
      if (isAdmin) {
        adminSocket = socket;
        console.log(`👑 Admin connected: ${socket.id}`);
      }
      
      console.log(`✅ User registered: ${userId} (${isAdmin ? 'Admin' : 'User'})`);
      socket.emit('registered', { success: true, userId });
    });

    // User requests a video call
    socket.on('call-request', (data) => {
      const { callerId, callerName, callType } = data;
      console.log(`📞 Call request from ${callerName} (${callerId})`);
      
      // Notify admin
      if (adminSocket) {
        adminSocket.emit('incoming-call', {
          callerId,
          callerName,
          callType,
          callId: `call-${Date.now()}`,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Handle call acceptance
    socket.on('accept-call', (data) => {
      const { callId, roomId, callerId } = data;
      const acceptedCallId = callId || roomId; // Support both callId and roomId
      console.log(`✅ Call accepted: ${acceptedCallId}`);
      
      const callerSocketId = users.get(callerId);
      if (callerSocketId) {
        io.to(callerSocketId).emit('call-accepted', { 
          callId: acceptedCallId,
          roomId: acceptedCallId // Also send roomId for WebRTC
        });
      }
    });

    // Handle call rejection
    socket.on('reject-call', (data) => {
      const { callId, callerId } = data;
      console.log(`❌ Call rejected: ${callId}`);
      
      const callerSocketId = users.get(callerId);
      if (callerSocketId) {
        io.to(callerSocketId).emit('call-rejected', { callId });
      }
    });

    // Handle call end
    socket.on('end-call', (data) => {
      const { callId } = data;
      console.log(`📴 Call ended: ${callId}`);
      
      // Broadcast to all in the room
      if (rooms.has(callId)) {
        rooms.get(callId).forEach((socketId) => {
          io.to(socketId).emit('call-ended', { callId });
        });
      }
    });

    // WebRTC Signaling: Offer
    socket.on('offer', (data) => {
      const { roomId, offer } = data;
      console.log(`📤 Offer received in room: ${roomId}`);
      
      // Broadcast offer to all other users in the room
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((socketId) => {
          if (socketId !== socket.id) {
            io.to(socketId).emit('offer', {
              offer,
              senderSocketId: socket.id,
              roomId,
            });
          }
        });
      }
    });

    // WebRTC Signaling: Answer
    socket.on('answer', (data) => {
      const { roomId, answer, targetSocketId } = data;
      console.log(`📤 Answer received in room: ${roomId}`);
      
      if (targetSocketId) {
        io.to(targetSocketId).emit('answer', {
          answer,
          senderSocketId: socket.id,
        });
      }
    });

    // WebRTC Signaling: ICE Candidates - broadcast to room
    socket.on('ice-candidate', (data) => {
      const { roomId, candidate } = data;
      
      // Broadcast ICE candidate to all other users in the room
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((socketId) => {
          if (socketId !== socket.id) {
            io.to(socketId).emit('ice-candidate', {
              candidate,
              senderSocketId: socket.id,
            });
          }
        });
      }
    });

    // Alternative ICE candidate handler
    socket.on('ice-candidate-to-room', (data) => {
      const { roomId, candidate } = data;
      
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((socketId) => {
          if (socketId !== socket.id) {
            io.to(socketId).emit('ice-candidate', {
              candidate,
              senderSocketId: socket.id,
            });
          }
        });
      }
    });

    // Join room for WebRTC
    socket.on('join-room', (data) => {
      const { roomId } = data;
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }
      rooms.get(roomId).add(socket.id);
      socket.join(roomId);
      
      console.log(`🚪 User ${socket.id} joined room ${roomId}`);
      
      // Notify others in room
      socket.to(roomId).emit('user-joined', { socketId: socket.id });
    });

    // Leave room
    socket.on('leave-room', (data) => {
      const { roomId } = data;
      
      if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);
        socket.leave(roomId);
        console.log(`🚪 User ${socket.id} left room ${roomId}`);
        
        // Notify others in room
        socket.to(roomId).emit('user-left', { socketId: socket.id });
      }
    });

    // ========== VIDEO CALL HANDLERS (WebRTC Signaling) ==========
    
    // Join video room - used by both user (caller) and admin (callee)
    socket.on('join-video-room', (data) => {
      const { roomId, userId, userName, isAdmin } = data;
      if (!roomId) return;
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }
      rooms.get(roomId).add(socket.id);
      socket.join(roomId);
      socket.userId = userId;
      socket.userName = userName || 'User';
      socket.isAdmin = isAdmin || false;
      
      console.log(`🎥 Video room: ${userName || userId} joined ${roomId}`);
      
      // Send any queued ICE candidates from OTHER participants (gathered before this peer joined)
      const queue = iceCandidateQueue.get(roomId);
      if (queue && queue.length > 0) {
        queue.forEach(({ candidate, fromSocketId }) => {
          if (fromSocketId !== socket.id) {
            io.to(socket.id).emit('video-ice-candidate', { roomId, candidate });
          }
        });
        iceCandidateQueue.delete(roomId);
      }
      
      // Notify others in room (so caller can send offer when admin joins)
      socket.to(roomId).emit('video-user-joined', { socketId: socket.id, userId, userName });
    });

    // Leave video room
    socket.on('leave-video-room', (data) => {
      const { roomId } = data;
      if (!roomId || !rooms.has(roomId)) return;
      
      rooms.get(roomId).delete(socket.id);
      socket.leave(roomId);
      console.log(`🎥 Video room: ${socket.id} left ${roomId}`);
      socket.to(roomId).emit('video-user-left', { socketId: socket.id });
    });

    // Incoming video call - forward to admin for instant notification
    socket.on('incoming-video-call', (data) => {
      const { callerId, callerName, roomId } = data;
      console.log(`📹 Incoming video call from ${callerName} in room ${roomId}`);
      if (adminSocket?.connected) {
        adminSocket.emit('incoming-video-call', { callerId, callerName, roomId, socketId: socket.id });
      }
    });

    // Video offer - forward to target socket or broadcast to room
    socket.on('video-offer', (data) => {
      const { roomId, offer, callerId, callerName, targetSocketId } = data;
      console.log(`📤 Video offer in room ${roomId}, target: ${targetSocketId || 'broadcast'}`);
      
      if (targetSocketId) {
        io.to(targetSocketId).emit('video-offer', { roomId, offer, callerId, callerName });
      } else if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((sid) => {
          if (sid !== socket.id) {
            io.to(sid).emit('video-offer', { roomId, offer, callerId, callerName });
          }
        });
      }
    });

    // Video answer - forward to caller (find by callerId in room)
    socket.on('video-answer', (data) => {
      const { roomId, answer, callerId } = data;
      console.log(`📤 Video answer in room ${roomId} for caller ${callerId}`);
      
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((sid) => {
          const targetSocket = io.sockets.sockets.get(sid);
          if (targetSocket && targetSocket.userId === callerId) {
            io.to(sid).emit('video-answer', { roomId, answer, callerId });
          }
        });
      }
    });

    // Video ICE candidate - broadcast to others in room, or queue if no one to receive yet
    socket.on('video-ice-candidate', (data) => {
      const { roomId, candidate } = data;
      
      if (!rooms.has(roomId)) return;
      
      const roomMembers = rooms.get(roomId);
      const otherMembers = [...roomMembers].filter(sid => sid !== socket.id);
      
      if (otherMembers.length > 0) {
        otherMembers.forEach((sid) => {
          io.to(sid).emit('video-ice-candidate', { roomId, candidate });
        });
      } else {
        // No one else in room yet - queue for when they join (max 50 per room)
        if (!iceCandidateQueue.has(roomId)) iceCandidateQueue.set(roomId, []);
        const queue = iceCandidateQueue.get(roomId);
        if (queue.length < 50) {
          queue.push({ candidate, fromSocketId: socket.id });
        }
      }
    });

    // Video call accepted - notify caller
    socket.on('video-accept-call', (data) => {
      const { roomId } = data;
      console.log(`✅ Video call accepted in room ${roomId}`);
      
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((sid) => {
          if (sid !== socket.id) {
            io.to(sid).emit('video-call-accepted', { roomId });
          }
        });
      }
    });

    // Offer ready signal (Admin -> Caller) - Added to prevent race conditions
    socket.on('offer-ready', (data) => {
      const { roomId } = data;
      console.log(`📢 Target ready for offer in room ${roomId}`);
      socket.to(roomId).emit('offer-ready', { roomId });
    });

    // End video call - notify all in room
    socket.on('end-video-call', (data) => {
      const { roomId } = data;
      console.log(`📴 Video call ended in room ${roomId}`);
      
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((sid) => {
          io.to(sid).emit('video-call-ended', { roomId, reason: 'Call ended' });
        });
      }
    });

    // Chat messaging
    socket.on('chat-message', (data) => {
      const { roomId, message, senderId, senderName, senderRole } = data;
      console.log(`💬 Chat message in ${roomId}: ${message}`);
      
      // Broadcast to all in room including sender
      if (rooms.has(roomId)) {
        rooms.get(roomId).forEach((socketId) => {
          io.to(socketId).emit('new-message', {
            message,
            senderId,
            senderName,
            senderRole,
            timestamp: new Date().toISOString(),
          });
        });
      }
    });

    // Join chat room
    socket.on('join-chat-room', (data) => {
      const { roomId } = data;
      socket.join(roomId);
      console.log(`💬 User ${socket.id} joined chat room ${roomId}`);
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { roomId, userId, userName, isTyping } = data;
      socket.to(roomId).emit('user-typing', { userId, userName, isTyping });
    });

    // Leave chat room
    socket.on('leave-chat-room', (data) => {
      const { roomId } = data;
      socket.leave(roomId);
      console.log(`💬 User ${socket.id} left chat room ${roomId}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.id}`);
      
      // Remove from users map
      const userId = socketToUser.get(socket.id);
      if (userId) {
        users.delete(userId);
        socketToUser.delete(socket.id);
      }
      
      // Remove from all rooms and notify (including video rooms)
      rooms.forEach((socketIds, roomId) => {
        if (socketIds.has(socket.id)) {
          socketIds.delete(socket.id);
          socket.to(roomId).emit('user-left', { socketId: socket.id });
          // For video rooms, also emit video-call-ended
          if (roomId.startsWith('call-')) {
            socket.to(roomId).emit('video-call-ended', { roomId, reason: 'User disconnected' });
          }
        }
      });
      
      if (adminSocket === socket) {
        adminSocket = null;
      }
    });
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> Socket.io server running on port ${port}`);
  });
