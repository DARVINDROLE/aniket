'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

// Types
export interface VideoCallState {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  isAudioOn: boolean;
  isVideoOn: boolean;
  callDuration: number;
  callStatus: 'idle' | 'calling' | 'ringing' | 'connected' | 'ended';
}

export interface VideoCallOptions {
  roomId: string;
  userId: string;
  userName: string;
  isAdmin: boolean;
  onCallAccepted?: () => void;
  onCallEnded?: (reason: string) => void;
  onRemoteStream?: (stream: MediaStream) => void;
}

// ICE Servers configuration - Using Google's STUN servers and Metered TURN servers
const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
  { urls: 'stun:global.stun.twilio.com:3478' },
  // TURN servers for better connectivity
  {
    urls: 'turn:tipashluxuries.metered.live:443',
    username: 'tipashluxuries.metered.live',
    credential: 'QbBOK8FxKQT5xNx3JK_a90QO0-PeliK6uPOHeiFQ43XB7utZ'
  },
  {
    urls: 'turn:tipashluxuries.metered.live:80?transport=tcp',
    username: 'tipashluxuries.metered.live',
    credential: 'QbBOK8FxKQT5xNx3JK_a90QO0-PeliK6uPOHeiFQ43XB7utZ'
  },
  {
    urls: 'turn:global.relay.metered.ca:443',
    username: 'free',
    credential: 'free'
  },
  {
    urls: 'turn:global.relay.metered.ca:80',
    username: 'free',
    credential: 'free'
  },
];

// Socket connection
let socket: Socket | null = null;

const getSocket = (): Socket => {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000,
      forceNew: true,
    });

    socket.on('connect', () => {
      console.log('[VideoCall] Socket connected:', socket?.id);
    });

    socket.on('disconnect', () => {
      console.log('[VideoCall] Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('[VideoCall] Socket connection error:', error);
    });
  }
  return socket;
};

export function useVideoCall({
  roomId,
  userId,
  userName,
  isAdmin,
  onCallAccepted,
  onCallEnded,
  onRemoteStream,
}: VideoCallOptions) {
  const [state, setState] = useState<VideoCallState>({
    localStream: null,
    remoteStream: null,
    isConnected: false,
    isConnecting: false,
    error: null,
    isAudioOn: true,
    isVideoOn: true,
    callDuration: 0,
    callStatus: 'idle',
  });

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeRoomIdRef = useRef<string>(roomId);
  const sentIceCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  // Get user media
  const getLocalMedia = useCallback(async (): Promise<MediaStream> => {
    // Stop existing stream if any
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280, max: 1920 },
        height: { ideal: 720, max: 1080 },
        facingMode: 'user',
        frameRate: { ideal: 30, max: 30 },
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    localStreamRef.current = stream;
    setState(prev => ({ ...prev, localStream: stream }));
    return stream;
  }, []);

  // Create peer connection
  const createPeerConnection = useCallback((): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 10,
    });

    // Handle remote tracks
    pc.ontrack = (event) => {
      console.log('[VideoCall] Received remote track');
      const [remoteStream] = event.streams;
      setState(prev => ({
        ...prev,
        remoteStream,
        isConnected: true,
        isConnecting: false,
        callStatus: 'connected',
      }));
      onRemoteStream?.(remoteStream);
    };

    // Handle ICE candidates - use activeRoomIdRef; store for re-send when admin joins
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const cand = event.candidate;
        sentIceCandidatesRef.current.push(cand);
        socketRef.current?.emit('video-ice-candidate', {
          roomId: activeRoomIdRef.current,
          candidate: cand,
        });
      }
    };

    // Handle ICE connection state
    pc.oniceconnectionstatechange = () => {
      console.log('[VideoCall] ICE connection state:', pc.iceConnectionState);
      
      if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
        setState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          callStatus: 'connected',
        }));
        onCallAccepted?.();
      } else if (pc.iceConnectionState === 'failed') {
        setState(prev => ({
          ...prev,
          error: 'Connection failed. Please try again.',
          isConnecting: false,
        }));
      } else if (pc.iceConnectionState === 'disconnected') {
        setState(prev => ({
          ...prev,
          error: 'Connection lost. Trying to reconnect...',
        }));
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [roomId, onCallAccepted, onRemoteStream]);

  // End call - defined first to avoid hoisting issues
  const endCall = useCallback(() => {
    console.log('[VideoCall] Ending call');

    // Stop call timer
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Notify server - use activeRoomIdRef in case state hasn't updated
    const roomToLeave = activeRoomIdRef.current || roomId;
    if (socketRef.current?.connected && roomToLeave) {
      socketRef.current.emit('end-video-call', { roomId: roomToLeave, userId });
      socketRef.current.emit('leave-video-room', { roomId: roomToLeave });
    }

    // Update state
    setState(prev => ({
      ...prev,
      localStream: null,
      remoteStream: null,
      isConnected: false,
      isConnecting: false,
      callStatus: 'ended',
      callDuration: 0,
    }));

    onCallEnded?.('Call ended');
  }, [roomId, userId, onCallEnded]);

  // Start call (initiator) - optional roomIdOverride for when React state hasn't updated yet
  const startCall = useCallback(async (roomIdOverride?: string) => {
    const activeRoomId = roomIdOverride || roomId;
    if (!activeRoomId) {
      setState(prev => ({ ...prev, error: 'Room ID is required', callStatus: 'idle' }));
      return;
    }
    activeRoomIdRef.current = activeRoomId;

    try {
      console.log('[VideoCall] Starting call in room:', activeRoomId);
      setState(prev => ({
        ...prev,
        isConnecting: true,
        error: null,
        callStatus: 'calling',
      }));

      // Get local media
      const stream = await getLocalMedia();
      
      // Connect to socket
      const s = getSocket();
      socketRef.current = s;

      // Wait for socket connection
      await new Promise<void>((resolve) => {
        if (s.connected) {
          resolve();
        } else {
          s.on('connect', () => resolve());
        }
      });

      // Join room
      s.emit('join-video-room', { roomId: activeRoomId, userId, userName, isAdmin });

      // Notify admin about incoming video call
      s.emit('incoming-video-call', { callerId: userId, callerName: userName, roomId: activeRoomId });

      // Create peer connection
      const pc = createPeerConnection();
      
      // Add local tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Send offer
      s.emit('video-offer', { roomId: activeRoomId, offer, callerId: userId, callerName: userName });

      // ICE candidate queue for trickle ICE (candidates may arrive before answer)
      const pendingIceCandidates: RTCIceCandidateInit[] = [];
      const flushIceCandidates = async () => {
        while (pendingIceCandidates.length > 0) {
          const c = pendingIceCandidates.shift();
          if (c) await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
        }
      };

      // Listen for answer
      s.on('video-answer', async (data: { answer: RTCSessionDescriptionInit }) => {
        if (data.answer) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
          await flushIceCandidates();
        }
      });

      // Listen for ICE candidates
      s.on('video-ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
        if (!data.candidate) return;
        if (pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {});
        } else {
          pendingIceCandidates.push(data.candidate);
        }
      });

      // Listen for call accepted
      s.on('video-call-accepted', () => {
        console.log('[VideoCall] Call accepted');
        setState(prev => ({
          ...prev,
          callStatus: 'connected',
          isConnected: true,
        }));
        onCallAccepted?.();
      });

      // Listen for call rejected
      s.on('video-call-rejected', (data: { reason: string }) => {
        console.log('[VideoCall] Call rejected:', data.reason);
        endCall();
        setState(prev => ({
          ...prev,
          error: data.reason || 'Call was rejected',
          callStatus: 'ended',
        }));
      });

      // Listen for call ended
      s.on('video-call-ended', (data: { reason: string }) => {
        console.log('[VideoCall] Call ended:', data.reason);
        endCall();
        onCallEnded?.(data.reason);
      });

      // Reset and listen for user joined - re-send offer + any gathered ICE candidates
      sentIceCandidatesRef.current = [];
      s.on('video-user-joined', async (data: { socketId: string }) => {
        console.log('[VideoCall] User joined, sending offer + ICE candidates to:', data.socketId);
        if (pc.localDescription) {
          s.emit('video-offer', { roomId: activeRoomId, offer: pc.localDescription, targetSocketId: data.socketId, callerId: userId, callerName: userName });
        }
        sentIceCandidatesRef.current.forEach((c) => {
          s.emit('video-ice-candidate', { roomId: activeRoomId, candidate: c });
        });
      });

    } catch (error: unknown) {
      console.error('[VideoCall] Start call error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to start call';
      
      if (errorMessage.includes('NotAllowedError') || errorMessage.includes('Permission denied')) {
        setState(prev => ({ ...prev, error: 'Camera/microphone permission denied', isConnecting: false, callStatus: 'idle' }));
      } else if (errorMessage.includes('NotFoundError') || errorMessage.includes('Devices not found')) {
        setState(prev => ({ ...prev, error: 'No camera or microphone found', isConnecting: false, callStatus: 'idle' }));
      } else {
        setState(prev => ({ ...prev, error: errorMessage, isConnecting: false, callStatus: 'idle' }));
      }
    }
  }, [roomId, userId, userName, isAdmin, getLocalMedia, createPeerConnection, onCallAccepted, onCallEnded, endCall]);

  // Answer call (receiver)
  const answerCall = useCallback(async () => {
    try {
      console.log('[VideoCall] Answering call...');
      setState(prev => ({
        ...prev,
        isConnecting: true,
        error: null,
        callStatus: 'ringing',
      }));

      // Get local media
      const stream = await getLocalMedia();
      
      // Connect to socket
      const s = getSocket();
      socketRef.current = s;

      // Wait for socket connection
      await new Promise<void>((resolve) => {
        if (s.connected) {
          resolve();
        } else {
          s.on('connect', () => resolve());
        }
      });

      // Join room
      s.emit('join-video-room', { roomId, userId, userName, isAdmin });

      // Notify that call is being answered
      s.emit('video-accept-call', { roomId, userId });

      // Create peer connection
      const pc = createPeerConnection();
      
      // Add local tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Listen for offer
      s.on('video-offer', async (data: { offer: RTCSessionDescriptionInit; callerId: string; callerName: string }) => {
        console.log('[VideoCall] Received offer');
        
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        
        s.emit('video-answer', { roomId, answer, callerId: data.callerId });
      });

      // Listen for ICE candidates
      s.on('video-ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
        if (data.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
      });

      // Notify caller that call was accepted
      s.emit('video-accept-call', { roomId, userId });

      // Listen for call ended
      s.on('video-call-ended', (data: { reason: string }) => {
        console.log('[VideoCall] Call ended:', data.reason);
        endCall();
        onCallEnded?.(data.reason);
      });

    } catch (error: unknown) {
      console.error('[VideoCall] Answer call error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to answer call';
      setState(prev => ({ ...prev, error: errorMessage, isConnecting: false, callStatus: 'idle' }));
    }
  }, [roomId, userId, userName, isAdmin, getLocalMedia, createPeerConnection, onCallEnded, endCall]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setState(prev => ({ ...prev, isVideoOn: videoTrack.enabled }));
        return videoTrack.enabled;
      }
    }
    return false;
  }, []);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setState(prev => ({ ...prev, isAudioOn: audioTrack.enabled }));
        return audioTrack.enabled;
      }
    }
    return false;
  }, []);

  // Start call timer
  useEffect(() => {
    if (state.isConnected && state.callStatus === 'connected') {
      callTimerRef.current = setInterval(() => {
        setState(prev => ({ ...prev, callDuration: prev.callDuration + 1 }));
      }, 1000);
    }

    return () => {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, [state.isConnected, state.callStatus]);

  // Set up socket event listeners for WebRTC signaling
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    // Listen for incoming video offers (when someone calls us)
    socket.on('video-offer', async (data: { offer: RTCSessionDescriptionInit; callerId: string; callerName: string; roomId: string }) => {
      console.log('[VideoCall] Received video offer from:', data.callerName);
      
      try {
        // Create peer connection if not exists
        if (!peerConnectionRef.current) {
          peerConnectionRef.current = new RTCPeerConnection({ iceServers: ICE_SERVERS });
          
          // Set up handlers
          peerConnectionRef.current.ontrack = (event) => {
            console.log('[VideoCall] Received remote track');
            const [remoteStream] = event.streams;
            setState(prev => ({ ...prev, remoteStream, isConnected: true, isConnecting: false, callStatus: 'connected' }));
          };
          
          peerConnectionRef.current.onicecandidate = (event) => {
            if (event.candidate) {
              socket.emit('video-ice-candidate', { roomId: data.roomId, candidate: event.candidate });
            }
          };
        }
        
        const pc = peerConnectionRef.current;
        if (!pc) return;

        // Set remote description (the offer)
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        
        // Get local stream if not already
        if (!localStreamRef.current) {
          localStreamRef.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          setState(prev => ({ ...prev, localStream: localStreamRef.current }));
        }
        
        // Add local tracks to peer connection
        if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(track => {
            pc.addTrack(track, localStreamRef.current!);
          });
        }
        
        // Create answer
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        
        // Send answer back
        socket.emit('video-answer', { roomId: data.roomId, answer, callerId: data.callerId });
        
        setState(prev => ({ ...prev, isConnecting: true, callStatus: 'ringing' }));
      } catch (error) {
        console.error('[VideoCall] Error handling video offer:', error);
      }
    });

    // Listen for video answers (response to our offer)
    socket.on('video-answer', async (data: { answer: RTCSessionDescriptionInit }) => {
      console.log('[VideoCall] Received video answer');
      
      try {
        const pc = peerConnectionRef.current;
        if (pc && data.answer) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        }
      } catch (error) {
        console.error('[VideoCall] Error handling video answer:', error);
      }
    });

    // Listen for ICE candidates
    socket.on('video-ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
      console.log('[VideoCall] Received ICE candidate');
      
      try {
        const pc = peerConnectionRef.current;
        if (pc && data.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
      } catch (error) {
        console.error('[VideoCall] Error handling ICE candidate:', error);
      }
    });

    // Listen for user joined
    socket.on('video-user-joined', (data: { socketId: string; userId: string; userName: string }) => {
      console.log('[VideoCall] User joined:', data.userName);
    });

    // Listen for user left
    socket.on('video-user-left', () => {
      console.log('[VideoCall] User left');
      setState(prev => ({ ...prev, remoteStream: null, isConnected: false, callStatus: 'ended' }));
    });

    return () => {
      socket.off('video-offer');
      socket.off('video-answer');
      socket.off('video-ice-candidate');
      socket.off('video-user-joined');
      socket.off('video-user-left');
    };
  }, []); // Empty deps - only run once on mount

  // Cleanup on unmount - don't depend on endCall to avoid infinite loop
  useEffect(() => {
    return () => {
      // Clean up peer connection
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }
      // Stop local stream
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
        localStreamRef.current = null;
      }
      // Disconnect socket
      if (socketRef.current?.connected) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  return {
    ...state,
    startCall,
    answerCall,
    endCall,
    toggleVideo,
    toggleAudio,
  };
}
