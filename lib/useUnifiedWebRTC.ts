'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getIceConfig } from './webrtc-utils';
import { getSocket } from './socket';

export type CallStatus = 'idle' | 'calling' | 'ringing' | 'connecting' | 'connected' | 'ended' | 'error';

export interface UnifiedWebRTCOptions {
  roomId: string;
  userId: string;
  userName: string;
  isAdmin: boolean;
  onRemoteStream?: (stream: MediaStream) => void;
  onCallConnected?: () => void;
  onCallEnded?: (reason?: string) => void;
  onCallError?: (error: string) => void;
}

export interface IncomingCallSignalData {
  callerId: string;
  callerName: string;
  roomId: string;
}

interface SignalPacket {
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  description?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  reason?: string;
}

export interface WebRTCState {
  callStatus: CallStatus;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  callDuration: number;
  isAudioOn: boolean;
  isVideoOn: boolean;
  devices: MediaDeviceInfo[];
  selectedVideoId: string;
  selectedAudioId: string;
  selectedSpeakerId: string;
  networkQuality: 'good' | 'poor' | 'unknown';
  error: string | null;
}

// Only mangle our OWN outgoing offers, NEVER incoming remote SDPs.
// Increased to 8000 (8 Mbps) to support 1440p/2K Ultra-HD quality
const mangleOutgoingSdp = (sdp: string): string => {
  // Add AS bandwidth cap after m=video
  if (!sdp.includes('b=AS:')) {
    return sdp.replaceAll(/^(m=video .*)$/gm, `$1\r\nb=AS:8000`);
  }
  return sdp;
};

export const useUnifiedWebRTC = (options: UnifiedWebRTCOptions) => {
  const { roomId, userId, userName, isAdmin, onRemoteStream, onCallConnected, onCallEnded, onCallError } = options;

  const [state, setState] = useState<WebRTCState>({
    callStatus: 'idle',
    localStream: null,
    remoteStream: null,
    callDuration: 0,
    isAudioOn: true,
    isVideoOn: true,
    devices: [],
    selectedVideoId: '',
    selectedAudioId: '',
    selectedSpeakerId: '',
    networkQuality: 'unknown',
    error: null,
  });

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  // Guard against simultaneous initializePeerConnection calls (race condition fix from Haven)
  const initPromiseRef = useRef<Promise<RTCPeerConnection | null> | null>(null);
  // Ref to the remote <video> element — written directly to bypass React render cycle.
  // The component MUST assign this ref to its remote video element.
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  // Fallback stream accumulator: when event.streams is empty (peer used addTrack without a stream)
  const remoteStreamAccRef = useRef<MediaStream | null>(null);
  const makingOffer = useRef(false);
  const ignoreOffer = useRef(false);
  const isSettingRemoteDescription = useRef(false);
  const iceCandidatesQueue = useRef<RTCIceCandidateInit[]>([]);
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const connectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const networkMonitorRef = useRef<NodeJS.Timeout | null>(null);

  // Use refs for identity to avoid stale closures in listeners
  const isPoliteRef = useRef(!isAdmin);
  const callStatusRef = useRef<CallStatus>('idle');
  
  useEffect(() => {
    isPoliteRef.current = !isAdmin;
  }, [isAdmin]);

  useEffect(() => {
    callStatusRef.current = state.callStatus;
  }, [state.callStatus]);

  const updateDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      setState(prev => ({ ...prev, devices: allDevices }));
    } catch (err) {
      console.warn('[WebRTC] Device enumeration failed:', err);
    }
  }, []);

  const cleanup = useCallback(() => {
    console.log('[WebRTC] Cleaning up connection...');
    if (callTimerRef.current) clearInterval(callTimerRef.current);
    if (connectionTimeoutRef.current) clearTimeout(connectionTimeoutRef.current);
    if (networkMonitorRef.current) clearInterval(networkMonitorRef.current);
    
    if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
    }
    if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
        localStreamRef.current = null;
    }
  }, []);

  const endCall = useCallback((reason = 'Call ended') => {
    console.log(`[WebRTC] Ending call: ${reason}`);
    
    cleanup();
    
    getSocket().emit('end-video-call', { roomId });
    
    setState(prev => ({ 
        ...prev, 
        callStatus: 'ended', 
        localStream: null, 
        remoteStream: null,
        callDuration: 0,
        networkQuality: 'unknown',
    }));
    
    onCallEnded?.(reason);
  }, [roomId, onCallEnded, cleanup]);

  // ─── handleDescription ───────────────────────────────────────────────────
  // IMPORTANT: Do NOT mangle incoming remote descriptions - it can corrupt them.
  // We only mangle our own outgoing offers in onnegotiationneeded.
  const handleDescription = useCallback(async (description: RTCSessionDescriptionInit) => {
    const pc = pcRef.current;
    if (!pc) return;

    const isOffer = description.type === 'offer';
    const collision = isOffer && (makingOffer.current || pc.signalingState !== 'stable');

    if (callStatusRef.current === 'ended' || callStatusRef.current === 'idle') {
       return;
    }

    ignoreOffer.current = !isPoliteRef.current && collision;
    if (ignoreOffer.current) {
      return;
    }

    if (collision && isPoliteRef.current) {
      await pc.setLocalDescription({ type: 'rollback' });
    }

    // Use the ORIGINAL remote SDP as-is — no mangling of incoming remote descriptions
    isSettingRemoteDescription.current = true;
    await pc.setRemoteDescription(description);
    isSettingRemoteDescription.current = false;

    if (isOffer) {
      await pc.setLocalDescription();
      getSocket().emit('video-answer', { 
        roomId, 
        answer: pc.localDescription 
      });
    }

    // Flush queued ICE candidates now that remote description is set
    while (iceCandidatesQueue.current.length) {
        const cand = iceCandidatesQueue.current.shift();
        if (cand && pc.remoteDescription) {
            await pc.addIceCandidate(cand).catch((e) => {
                console.warn('[ICE] Queue flush error:', e);
            });
        }
    }
  }, [roomId]);

  const handleSignal = useCallback(async (data: SignalPacket) => {
    const pc = pcRef.current;
    if (!pc) return;

    try {
      const description = data.offer || data.answer || data.description;
      if (description) {
        await handleDescription(description);
      } else if (data.candidate) {
        if (pc.remoteDescription && !isSettingRemoteDescription.current) {
          await pc.addIceCandidate(data.candidate).catch((e) => {
             console.warn('[ICE] Direct addition error:', e);
          });
        } else {
          iceCandidatesQueue.current.push(data.candidate);
        }
      }
    } catch (err) {
      if (!ignoreOffer.current) console.error('[WebRTC] Handshake error:', err);
    }
  }, [handleDescription]);

  const fetchIceConfig = async () => {
    try {
        const res = await fetch('/api/webrtc/config');
        if (!res.ok) throw new Error('Proxy config failed');
        return await res.json();
    } catch {
        console.warn('[WebRTC] Falling back to default ICE config');
        return getIceConfig();
    }
  };

  // ─── handleTrackEvent ────────────────────────────────────────────────────
  // KEY RULES:
  // 1. Use event.streams[0] when available (browser-managed, most reliable).
  // 2. When event.streams is empty (peer called addTrack without a stream),
  //    accumulate tracks into our own MediaStream — don't bail silently.
  // 3. Write srcObject directly to the DOM via ref — never wait for React
  //    to re-render, because the video element might not be in the DOM yet
  //    when the effect would fire.
  const handleTrackEvent = useCallback((event: RTCTrackEvent) => {
    if (connectionTimeoutRef.current) clearTimeout(connectionTimeoutRef.current);
    console.log(`[WebRTC] ontrack → kind=${event.track.kind} streams=${event.streams.length}`);

    let stream: MediaStream;

    if (event.streams.length > 0) {
      // Happy path: browser gave us a managed stream
      stream = event.streams[0];
    } else {
      // Fallback: peer used addTrack(track) without providing a stream.
      // Build our own accumulator stream so all tracks end up together.
      remoteStreamAccRef.current ??= new MediaStream();
      // Only add the track if it's not already in the stream
      const alreadyHas = remoteStreamAccRef.current.getTracks()
        .some(t => t.id === event.track.id);
      if (!alreadyHas) {
        remoteStreamAccRef.current.addTrack(event.track);
      }
      // Also listen for future tracks on this stream (e.g. video arrives after audio)
      event.track.onunmute = () => {
        const s = remoteStreamAccRef.current;
        if (s) attachRemoteStream(s);
      };
      stream = remoteStreamAccRef.current;
    }

    attachRemoteStream(stream);
  }, [onRemoteStream, onCallConnected]); // eslint-disable-line react-hooks/exhaustive-deps

  // Separated so it can be called from both the ontrack handler and onunmute
  const attachRemoteStream = useCallback((stream: MediaStream) => {
    // 1. Write directly to DOM via ref — bypasses React render scheduling
    const videoEl = remoteVideoRef.current ?? 
      (document.getElementById('remoteVideo') as HTMLVideoElement | null);
    if (videoEl && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      videoEl.play().catch(() => {});
      console.log('[WebRTC] srcObject attached directly to DOM element');
    }

    // 2. Update React state (causes re-render + isConnected=true)
    setState(prev => ({
      ...prev,
      remoteStream: stream,
      callStatus: 'connected',
    }));

    onRemoteStream?.(stream);
    onCallConnected?.();
  }, [onRemoteStream, onCallConnected]);

  const startNetworkMonitor = useCallback((pc: RTCPeerConnection) => {
    if (networkMonitorRef.current) clearInterval(networkMonitorRef.current);
    networkMonitorRef.current = setInterval(async () => {
      if (pc.connectionState !== 'connected') return;
      try {
        const stats = await pc.getStats();
        let isPoor = false;
        stats.forEach(report => {
          if (report.type === 'candidate-pair' && report.state === 'succeeded') {
            if (report.currentRoundTripTime > 0.5) isPoor = true;
            if (report.availableOutgoingBitrate && report.availableOutgoingBitrate < 150000) isPoor = true;
          }
          if (report.type === 'remote-inbound-rtp' && report.fractionLost > 0.08) {
            isPoor = true;
          }
        });
        const newQuality = isPoor ? 'poor' : 'good';
        setState(prev => prev.networkQuality === newQuality ? prev : { ...prev, networkQuality: newQuality });
      } catch { /* ignore getStats errors */ }
    }, 3000);
  }, []);

  const handleConnectionStateChange = useCallback((pc: RTCPeerConnection) => {
    console.log(`[WebRTC] Connection State: ${pc.connectionState}`);
    if (pc.connectionState === 'connected') {
        console.log('%c[WebRTC] SUCCESS: Connection Established!', 'color: green; font-weight: bold;');
        setState(prev => ({ ...prev, networkQuality: 'good' }));
        
        pc.getSenders().forEach((sender) => {
          if (sender.track?.kind === 'video') {
            const params = sender.getParameters();
            if (!params.encodings) params.encodings = [{}];
            params.encodings[0].maxBitrate = 8_000_000;
            params.encodings[0].maxFramerate = 60;
            params.encodings[0].priority = 'high';
            params.encodings[0].networkPriority = 'high';
            params.encodings[0].scaleResolutionDownBy = 1;
            params.degradationPreference = 'maintain-resolution';
            sender.setParameters(params).catch(err => {
              console.warn('[WebRTC] Bitrate limit error:', err);
            });
          }
        });

        startNetworkMonitor(pc);
    }
    if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        if (networkMonitorRef.current) clearInterval(networkMonitorRef.current);
        onCallError?.('Cross-network connection failed or disconnected.');
    }
  }, [onCallError, startNetworkMonitor]);

  const createPeerConnection = useCallback(async () => {
    // Haven race-condition guard: if already initializing, wait for that promise
    if (initPromiseRef.current !== null) {
      console.log('[WebRTC] ⏳ Already initializing PC, awaiting existing promise...');
      return initPromiseRef.current;
    }
    if (pcRef.current && pcRef.current.connectionState !== 'closed') {
      return pcRef.current;
    }

    initPromiseRef.current = (async () => {
      try {
        const config = await fetchIceConfig();
        const pc = new RTCPeerConnection(config);
        const socket = getSocket();

        // Clear stale ICE candidates AND remote stream accumulator from any previous connection
        iceCandidatesQueue.current = [];
        remoteStreamAccRef.current = null;

    pc.ontrack = handleTrackEvent;

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        let type = 'HOST';
        if (candidate.candidate.includes('typ relay')) {
          type = 'RELAY (TURN)';
        } else if (candidate.candidate.includes('typ srflx')) {
          type = 'STUN';
        }
        console.log(`[ICE] Gathered ${type} candidate`);
        socket.emit('video-ice-candidate', { roomId, candidate });
      }
    };

    pc.onconnectionstatechange = () => handleConnectionStateChange(pc);
    
    pc.oniceconnectionstatechange = () => {
        console.log(`[WebRTC] ICE State: ${pc.iceConnectionState}`);
        // Only restart on definitive failure — 'disconnected' is transient (e.g. brief mobile handoff)
        if (pc.iceConnectionState === 'failed') {
            try { pc.restartIce(); } catch { /* noop */ }
        }
    };

    pc.onnegotiationneeded = async () => {
        if (makingOffer.current) return;
        try {
            makingOffer.current = true;
            await pc.setLocalDescription();
            
            // Mangle ONLY our own outgoing offer SDP for higher bitrate hints
            const rawSdp = pc.localDescription?.sdp ?? '';
            const mangledSdp = mangleOutgoingSdp(rawSdp);

            socket.emit('video-offer', { 
                roomId, 
                offer: { type: pc.localDescription?.type, sdp: mangledSdp }, 
                callerId: userId, 
                callerName: userName 
            });
        } catch (err) {
            console.error('[WebRTC] Negotiation failed:', err);
        } finally {
            makingOffer.current = false;
        }
    };

    pcRef.current = pc;
    
    connectionTimeoutRef.current = setTimeout(() => {
        if (pc.connectionState !== 'connected') {
            endCall('Connection timed out');
            onCallError?.('Connection timed out. Check your network.');
        }
    }, 35_000);

    return pc;
      } finally {
        initPromiseRef.current = null;
      }
    })();

    return initPromiseRef.current;
  }, [roomId, userId, userName, handleTrackEvent, endCall, onCallError, handleConnectionStateChange]);

  const getLocalMedia = useCallback(async (videoDeviceId?: string, audioDeviceId?: string) => {
    try {
      if (localStreamRef.current && !videoDeviceId && !audioDeviceId) return localStreamRef.current;
      
      if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(t => t.stop());
      }

      const constraints = { 
        video: { 
          // Haven pattern: use 'ideal' not 'exact' so the browser degrades gracefully
          // instead of hard-failing with OverconstrainedError on strict hardware
          deviceId: videoDeviceId ? { ideal: videoDeviceId } : undefined,
          facingMode: videoDeviceId ? undefined : 'user', 
          width: { ideal: 2560, max: 4096 }, 
          height: { ideal: 1440, max: 2160 },
          aspectRatio: { ideal: 1.7777777778 },
          frameRate: { min: 24, ideal: 60, max: 120 }
        }, 
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          deviceId: audioDeviceId ? { ideal: audioDeviceId } : undefined
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStreamRef.current = stream;
      setState(prev => ({ 
        ...prev, 
        localStream: stream,
        isAudioOn: stream.getAudioTracks().every(t => t.enabled),
        isVideoOn: stream.getVideoTracks().every(t => t.enabled),
        selectedVideoId: videoDeviceId || prev.selectedVideoId,
        selectedAudioId: audioDeviceId || prev.selectedAudioId
      }));
      return stream;
    } catch (err: unknown) {
      // Haven-style friendly error categorization
      let msg = 'Failed to access camera/microphone';
      if (err instanceof Error) {
        if (err.name === 'NotReadableError' || err.message.includes('Device in use')) {
          msg = 'Camera is being used by another app or tab. Please close other video apps and try again.';
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          msg = 'Camera/microphone access denied. Please allow permissions in your browser and refresh.';
        } else if (err.name === 'NotFoundError') {
          msg = 'No camera or microphone found. Please connect a device and try again.';
        } else {
          msg = err.message;
        }
      }
      setState(prev => ({ ...prev, error: msg, callStatus: 'error' }));
      onCallError?.(msg);
      throw err;
    }
  }, [onCallError]);

  const handleSpeakerSwitch = useCallback(async (deviceId: string) => {
    setState(prev => ({ ...prev, selectedSpeakerId: deviceId }));
    const rv = document.getElementById('remoteVideo') as HTMLVideoElement & { setSinkId?: (id: string) => Promise<void> };
    if (rv?.setSinkId) {
      try {
        await rv.setSinkId(deviceId);
      } catch (err) {
        console.warn('[WebRTC] Failed to set speaker:', err);
      }
    }
  }, []);

  const handleDeviceFallback = useCallback(async (type: 'video' | 'audio', deviceId: string) => {
    console.warn('[WebRTC] OverconstrainedError — retrying with relaxed ideal constraints...');
    try {
      const fallbackStream = await navigator.mediaDevices.getUserMedia({
        video: type === 'video' ? { deviceId: { ideal: deviceId } } : false,
        audio: type === 'audio' ? { deviceId: { ideal: deviceId }, echoCancellation: true, noiseSuppression: true } : false,
      });
      const pc = pcRef.current;
      if (pc) {
        fallbackStream.getTracks().forEach(track => {
          const sender = pc.getSenders().find(s => s.track?.kind === track.kind);
          if (sender) sender.replaceTrack(track);
        });
      }
      setState(prev => ({ ...prev, localStream: new MediaStream(fallbackStream.getTracks()) }));
    } catch (fallbackErr) {
      console.error('[WebRTC] Fallback device switch also failed:', fallbackErr);
    }
  }, []);

  const switchDevice = useCallback(async (type: 'video' | 'audio' | 'speaker', deviceId: string) => {
    if (type === 'speaker') {
      await handleSpeakerSwitch(deviceId);
      return;
    }

    const videoId = type === 'video' ? deviceId : state.selectedVideoId;
    const audioId = type === 'audio' ? deviceId : state.selectedAudioId;
    
    try {
      const newStream = await getLocalMedia(videoId, audioId);
      if (pcRef.current) {
        const senders = pcRef.current.getSenders();
        newStream.getTracks().forEach(track => {
          const sender = senders.find(s => s.track?.kind === track.kind);
          if (sender) sender.replaceTrack(track);
        });
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'OverconstrainedError') {
        await handleDeviceFallback(type, deviceId);
      } else {
        console.error('[WebRTC] Failed to switch device:', err);
      }
    }
  }, [state.selectedVideoId, state.selectedAudioId, getLocalMedia, handleSpeakerSwitch, handleDeviceFallback]);

  const enforceHighQualitySender = (sender: RTCRtpSender, track: MediaStreamTrack) => {
    if (track.kind === 'video') {
      try {
        const params = sender.getParameters();
        if (!params.encodings) params.encodings = [{}];
        // Bumped to 8 Mbps for maximum 2K quality
        params.encodings[0].maxBitrate = 8_000_000; 
        params.encodings[0].networkPriority = 'high';
        params.encodings[0].scaleResolutionDownBy = 1;
        params.degradationPreference = 'maintain-resolution'; 
        sender.setParameters(params).catch(e => console.warn('[WebRTC] HD enforcement error:', e));
      } catch (e) {
        console.warn('[WebRTC] Sender params error:', e);
      }
    }
  };

  const startCall = useCallback(async (activeRoomIdOverride?: string) => {
    const activeRoomId = activeRoomIdOverride || roomId;
    setState(prev => ({ ...prev, callStatus: 'calling', error: null }));
    
    try {
      const stream = await getLocalMedia();
      const pc = await createPeerConnection();
      if (!pc) return; // guard: race-condition guard returned null
      stream.getTracks().forEach(track => {
        const sender = pc.addTrack(track, stream);
        enforceHighQualitySender(sender, track);
      });
      getSocket().emit('join-video-room', { roomId: activeRoomId, userId, userName, isAdmin: false });
    } catch (err) {
       onCallError?.(err instanceof Error ? err.message : 'Call failed');
    }
  }, [roomId, userId, userName, getLocalMedia, createPeerConnection, onCallError]);

  const answerCall = useCallback(async (activeRoomIdOverride?: string) => {
    const activeRoomId = activeRoomIdOverride || roomId;
    setState(prev => ({ ...prev, callStatus: 'connecting', error: null }));
    
    try {
      const stream = await getLocalMedia();
      const pc = await createPeerConnection();
      if (!pc) return; // guard: race-condition guard returned null
      stream.getTracks().forEach(track => {
        const sender = pc.addTrack(track, stream);
        enforceHighQualitySender(sender, track);
      });
      getSocket().emit('join-video-room', { roomId: activeRoomId, userId, userName, isAdmin: true });
      getSocket().emit('video-accept-call', { roomId: activeRoomId, adminId: userId });
    } catch (err) {
       onCallError?.(err instanceof Error ? err.message : 'Call failed');
    }
  }, [roomId, userId, userName, getLocalMedia, createPeerConnection, onCallError]);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const track = localStreamRef.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setState(prev => ({ ...prev, isAudioOn: track.enabled }));
      }
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const track = localStreamRef.current.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setState(prev => ({ ...prev, isVideoOn: track.enabled }));
      }
    }
  }, []);

  useEffect(() => {
    if (state.callStatus === 'connected') {
      callTimerRef.current = setInterval(() => {
        setState(prev => ({ ...prev, callDuration: prev.callDuration + 1 }));
      }, 1000);
    } else if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    return () => { if (callTimerRef.current) clearInterval(callTimerRef.current); };
  }, [state.callStatus]);

  const reset = useCallback(() => {
    setState(prev => ({
        ...prev,
        callStatus: 'idle',
        localStream: null,
        remoteStream: null,
        callDuration: 0,
        error: null,
    }));
    if (pcRef.current) { pcRef.current.close(); pcRef.current = null; }
    iceCandidatesQueue.current = [];
  }, []);

  useEffect(() => {
    updateDevices();
    if (navigator.mediaDevices) {
      navigator.mediaDevices.addEventListener('devicechange', updateDevices);
    }
    return () => {
      if (navigator.mediaDevices) {
        navigator.mediaDevices.removeEventListener('devicechange', updateDevices);
      }
    };
  }, [updateDevices]);

  useEffect(() => {
    const socket = getSocket();
    const handleSignalEvent = (d: SignalPacket) => handleSignal(d);
    const onEnded = (d: { reason?: string }) => endCall(d.reason);
    
    const onCallTaken = (d: { roomId: string, adminId: string }) => {
      if (d.roomId === roomId && d.adminId !== userId && isAdmin) {
        if (state.callStatus === 'ringing' || state.callStatus === 'calling') {
          reset();
          onCallEnded?.('Call handled by another agent');
        }
      }
    };

    const onAlreadyTaken = (d: { roomId: string }) => {
      if (d.roomId === roomId) {
        reset();
        onCallError?.('This call is already being handled by another agent.');
      }
    };

    // When admin accepts, the user side receives this event.
    // It's a signal to update status from 'calling' to 'connecting'
    // so that the UI reflects "Admin joined, establishing video..."
    const onCallAccepted = (d: { roomId: string; adminId: string }) => {
      if (d.roomId === roomId && callStatusRef.current === 'calling') {
        console.log('[WebRTC] Admin accepted call, moving to connecting state.');
        setState(prev => ({ ...prev, callStatus: 'connecting' }));
      }
    };
    
    socket.on('video-offer', handleSignalEvent);
    socket.on('video-answer', handleSignalEvent);
    socket.on('video-ice-candidate', handleSignalEvent);
    socket.on('video-call-ended', onEnded);
    socket.on('call-taken', onCallTaken);
    socket.on('call-already-taken', onAlreadyTaken);
    socket.on('video-call-accepted', onCallAccepted);
    
    return () => {
      socket.off('video-offer', handleSignalEvent);
      socket.off('video-answer', handleSignalEvent);
      socket.off('video-ice-candidate', handleSignalEvent);
      socket.off('video-call-ended', onEnded);
      socket.off('call-taken', onCallTaken);
      socket.off('call-already-taken', onAlreadyTaken);
      socket.off('video-call-accepted', onCallAccepted);
    };
  }, [roomId, userId, isAdmin, state.callStatus, handleSignal, endCall, reset, onCallEnded, onCallError]);

  return {
    ...state,
    startCall,
    answerCall,
    endCall,
    reset,
    toggleAudio,
    toggleVideo,
    switchDevice,
    updateDevices,
    // Expose ref so the parent component can wire the <video> element directly.
    // This allows srcObject to be set immediately without waiting for React re-render.
    remoteVideoRef,
  };
};
