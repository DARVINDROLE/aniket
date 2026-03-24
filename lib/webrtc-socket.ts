'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

// ICE servers are fetched dynamically from /api/webrtc/config so they use
// environment-variable TURN credentials and include TURNS/TLS fallback.
// This fallback is only used if the API call fails.
const FALLBACK_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

async function fetchIceConfig(): Promise<RTCConfiguration> {
  try {
    const res = await fetch('/api/webrtc/config');
    if (!res.ok) throw new Error('ICE config fetch failed');
    return await res.json() as RTCConfiguration;
  } catch {
    console.warn('[WebRTC Socket] Using fallback ICE config');
    return { iceServers: FALLBACK_ICE_SERVERS };
  }
}

interface UseWebRTCSocketOptions {
  roomId: string;
  userId: string;
  userName?: string;
  isAdmin?: boolean;
  onRemoteStream?: (stream: MediaStream) => void;
  onCallAccepted?: () => void;
  onCallRejected?: (reason: string) => void;
  onCallEnded?: (reason: string) => void;
}

export function useWebRTCSocket(options: UseWebRTCSocketOptions) {
  const { roomId, userId, userName = 'User', isAdmin = false, onRemoteStream, onCallAccepted, onCallRejected, onCallEnded } = options;
  
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const activeRoomIdRef = useRef<string>(roomId);
  // Exposed so the component can write srcObject directly, bypassing React render cycle
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  // Accumulator for when event.streams is empty (peer used addTrack without stream)
  const remoteStreamAccRef = useRef<MediaStream | null>(null);

  // Get socket connection
  const getSocket = useCallback((): Socket => {
    if (!socketRef.current) {
      socketRef.current = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
        forceNew: true,
      });

      socketRef.current.on('connect', () => {
        console.log('[WebRTC Socket] Connected:', socketRef.current?.id);
      });

      socketRef.current.on('disconnect', () => {
        console.log('[WebRTC Socket] Disconnected');
      });
    }
    return socketRef.current;
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
      }
    }
  }, [localStream]);

  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
      }
    }
  }, [localStream]);

  const startLocalStream = useCallback(async () => {
    try {
      // First check if media devices are available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Media devices not supported');
        throw new Error('Media devices not supported in this browser');
      }

      // First request video only, then audio - this helps avoid resource conflicts
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
            facingMode: 'user',
            frameRate: { ideal: 30, max: 30 },
          },
          audio: true,
        });
      } catch (videoError: unknown) {
        // If video fails, try audio only
        console.warn('Video failed, trying audio only:', videoError);
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
      }
      
      setLocalStream(stream);
      localStreamRef.current = stream;
      return stream;
    } catch (error: unknown) {
      console.error('Error accessing media devices:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Provide more specific error messages
      if (errorMessage.includes('NotReadableError') || errorMessage.includes('Could not start video source')) {
        throw new Error('Camera is already in use by another application. Please close other apps using your camera and try again.');
      } else if (errorMessage.includes('NotAllowedError') || errorMessage.includes('Permission denied')) {
        throw new Error('Camera/microphone permission denied. Please allow camera and microphone access in your browser settings.');
      } else if (errorMessage.includes('NotFoundError') || errorMessage.includes('Devices not found')) {
        throw new Error('No camera or microphone found. Please connect a camera and try again.');
      } else {
        throw new Error(`Failed to access camera/microphone: ${errorMessage}`);
      }
    }
  }, []);

  // Join room only - for answering calls. Pass roomIdOverride if React state hasn't updated.
  const joinRoomOnly = useCallback(async (roomIdOverride?: string) => {
    const activeRoomId = roomIdOverride || roomId;
    if (!activeRoomId) {
      console.error('[WebRTC Socket] No room ID - cannot join');
      throw new Error('Room ID is required to join video call');
    }
    activeRoomIdRef.current = activeRoomId;

    try {
      console.log('[WebRTC Socket] Joining room (answer mode):', activeRoomId);
      setIsConnecting(true);

      // Get local media
      const stream = await startLocalStream();
      if (!stream) {
        throw new Error('Failed to get local media');
      }

      // Connect to socket
      const s = getSocket();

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

      // Notify about incoming video call if this is admin answering
      if (isAdmin) {
        s.emit('video-accept-call', { roomId: activeRoomId, userId });
      }

      // Create peer connection using dynamic ICE config
      const iceConfig = await fetchIceConfig();
      const pc = new RTCPeerConnection(iceConfig);
      peerConnectionRef.current = pc;
      remoteStreamAccRef.current = null; // Reset accumulator for new session

      // Add local tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Handle remote tracks — must handle empty event.streams
      // (when the remote peer called addTrack without providing a stream argument)
      pc.ontrack = (event) => {
        console.log(`[WebRTC Socket] ontrack kind=${event.track.kind} streams=${event.streams.length}`);

        let remote: MediaStream;
        if (event.streams.length > 0) {
          remote = event.streams[0];
        } else {
          // Build accumulator stream so all tracks end up together
          remoteStreamAccRef.current ??= new MediaStream();
          const acc = remoteStreamAccRef.current;
          if (!acc.getTracks().some(t => t.id === event.track.id)) {
            acc.addTrack(event.track);
          }
          // Re-attach on unmute in case track was muted during negotiation
          event.track.onunmute = () => attachRemote(acc);
          remote = acc;
        }
        attachRemote(remote);
      };

      const attachRemote = (stream: MediaStream) => {
        // Write srcObject directly to DOM — don't wait for React re-render
        const videoEl = remoteVideoRef.current ??
          (document.getElementById('remoteVideo') as HTMLVideoElement | null);
        if (videoEl && videoEl.srcObject !== stream) {
          videoEl.srcObject = stream;
          videoEl.play().catch(() => {});
        }
        setRemoteStream(stream);
        setIsConnected(true);
        setIsConnecting(false);
        onRemoteStream?.(stream);
        onCallAccepted?.();
      };

      // ICE candidate queue for trickle ICE (candidates may arrive before remote description)
      const pendingIceCandidates: RTCIceCandidateInit[] = [];
      const flushIceCandidates = async () => {
        while (pendingIceCandidates.length > 0) {
          const c = pendingIceCandidates.shift();
          if (c) await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          s.emit('video-ice-candidate', { roomId: activeRoomId, candidate: event.candidate });
        }
      };

      // Handle ICE connection state
      pc.oniceconnectionstatechange = () => {
        console.log('[WebRTC Socket] ICE connection state:', pc.iceConnectionState);
        if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
          setIsConnected(true);
          setIsConnecting(false);
          onCallAccepted?.();
        } else if (pc.iceConnectionState === 'failed') {
          setIsConnecting(false);
          onCallRejected?.('Connection failed');
        }
      };

      // Listen for video offer
      s.on('video-offer', async (data: { offer: RTCSessionDescriptionInit; callerId: string; callerName: string }) => {
        console.log('[WebRTC Socket] Received offer from:', data.callerName);
        
        if (pc.signalingState === 'have-local-offer') {
          return; // Already have an offer
        }

        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        await flushIceCandidates();
        
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        
        s.emit('video-answer', { roomId: activeRoomId, answer, callerId: data.callerId });
      });

      // Listen for ICE candidates from remote (with queue for trickle ICE)
      s.on('video-ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
        if (!data.candidate) return;
        if (pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {});
        } else {
          pendingIceCandidates.push(data.candidate);
        }
      });

      // Listen for call ended
      s.on('video-call-ended', () => {
        console.log('[WebRTC Socket] Call ended by remote');
        // Clean up local resources
        if (peerConnectionRef.current) {
          peerConnectionRef.current.close();
          peerConnectionRef.current = null;
        }
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        setLocalStream(null);
        setRemoteStream(null);
        setIsConnected(false);
        setIsConnecting(false);
        onCallEnded?.('Call ended by remote');
      });

      return true;
    } catch (error) {
      console.error('[WebRTC Socket] Join room error:', error);
      setIsConnecting(false);
      throw error;
    }
  }, [roomId, userId, userName, isAdmin, startLocalStream, getSocket, onRemoteStream, onCallAccepted, onCallRejected, onCallEnded]);

  const endCall = useCallback(() => {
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
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (remoteStream) {
      remoteStream.getTracks().forEach(track => track.stop());
    }
    
    setLocalStream(null);
    setRemoteStream(null);
    setIsConnected(false);
    setIsConnecting(false);

    // Notify server - use activeRoomIdRef for correct room
    const roomToLeave = activeRoomIdRef.current || roomId;
    if (socketRef.current?.connected && roomToLeave) {
      socketRef.current.emit('end-video-call', { roomId: roomToLeave, userId });
      socketRef.current.emit('leave-video-room', { roomId: roomToLeave });
    }
  }, [localStream, remoteStream, roomId, userId]);

  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
    };
  }, []);

  return {
    localStream,
    remoteStream,
    isConnecting,
    isConnected,
    toggleVideo,
    toggleAudio,
    startLocalStream,
    endCall,
    joinRoomOnly,
    remoteVideoRef,
  };
};

export default useWebRTCSocket;
