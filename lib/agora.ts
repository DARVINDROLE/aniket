'use client';

import { useRef, useCallback, useState, useEffect } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let AgoraRTC: any = null;

interface UseAgoraOptions {
  appId: string;
}

interface AgoraUser {
  uid: string | number;
  hasVideo: boolean;
  hasAudio: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  videoTrack?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  audioTrack?: any;
}

export function useAgoraVideo({ appId }: UseAgoraOptions) {
  const [localStream, setLocalStream] = useState<unknown>(null);
  const [localAudio, setLocalAudio] = useState<unknown>(null);
  const [remoteUsers, setRemoteUsers] = useState<Map<string | number, AgoraUser>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isClientSide, setIsClientSide] = useState(false);
  
  const clientRef = useRef<unknown>(null);
  const currentChannelRef = useRef<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const localVideoTrackRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const localAudioTrackRef = useRef<any>(null);
  const initializedRef = useRef(false);

  // Set client-side flag
  useEffect(() => {
    setIsClientSide(true);
  }, []);
  
  // Initialize client only on client side
  useEffect(() => {
    if (!isClientSide || !appId || initializedRef.current) return;
    
    const init = async () => {
      try {
        // Dynamic import to avoid SSR issues
        const agoraModule = await import('agora-rtc-sdk-ng');
        AgoraRTC = agoraModule.default;
        
        const client = AgoraRTC.createClient({
          mode: 'rtc',
          codec: 'vp8',
        });
        
        clientRef.current = client;
        initializedRef.current = true;
        
        // Handle remote user joined
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        client.on('user-published', async (user: any, mediaType: 'video' | 'audio') => {
          console.log('[Agora] User published:', user.uid, mediaType);
          console.log('[Agora] User has videoTrack:', !!user.videoTrack);
          console.log('[Agora] User has audioTrack:', !!user.audioTrack);
          
          // Subscribe to the user's media
          await client.subscribe(user, mediaType);
          console.log('[Agora] Subscribed to user media');
          
          // Update remote users with track info
          setRemoteUsers(prev => {
            const newMap = new Map(prev);
            const existingUser = newMap.get(user.uid) || {
              uid: user.uid,
              hasVideo: false,
              hasAudio: false,
              videoTrack: undefined,
              audioTrack: undefined,
            } as AgoraUser;
            
            if (mediaType === 'video') {
              existingUser.hasVideo = true;
              existingUser.videoTrack = user.videoTrack;
              console.log('[Agora] Set video track for user:', user.uid);
            }
            if (mediaType === 'audio') {
              existingUser.hasAudio = true;
              existingUser.audioTrack = user.audioTrack;
              // Play audio automatically
              user.audioTrack?.play();
            }
            
            newMap.set(user.uid, existingUser);
            console.log('[Agora] Remote users map:', Array.from(newMap.keys()));
            return newMap;
          });
        });
        
        // Handle remote user left video/audio
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        client.on('user-unpublished', (user: any, mediaType: 'video' | 'audio') => {
          console.log('User unpublished:', user.uid, mediaType);
          
          setRemoteUsers(prev => {
            const newMap = new Map(prev);
            const existingUser = newMap.get(user.uid);
            if (existingUser) {
              if (mediaType === 'video') {
                existingUser.hasVideo = false;
                existingUser.videoTrack = undefined;
              }
              if (mediaType === 'audio') {
                existingUser.hasAudio = false;
                existingUser.audioTrack = undefined;
              }
              if (!existingUser.hasVideo && !existingUser.hasAudio) {
                newMap.delete(user.uid);
              }
            }
            return newMap;
          });
        });
        
        // Handle user left
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        client.on('user-left', (user: any) => {
          console.log('User left:', user.uid);
          setRemoteUsers(prev => {
            const newMap = new Map(prev);
            newMap.delete(user.uid);
            return newMap;
          });
        });
        
        // Handle connection state change
        client.on('connection-state-change', (curState: string, prevState: string, reason?: string) => {
          console.log('Agora connection state:', curState, prevState, reason);
          if (curState === 'CONNECTED') {
            setIsConnected(true);
            setIsConnecting(false);
            setError(null);
          } else if (curState === 'DISCONNECTED') {
            setIsConnected(false);
            setIsConnecting(false);
          } else if (curState === 'CONNECTING') {
            setIsConnecting(true);
          }
        });
        
        // Handle failure
        client.on('failure', (err: Error) => {
          console.error('Agora failure:', err);
          setError(err.message);
          setIsConnecting(false);
        });
      } catch (err) {
        console.error('Error initializing Agora:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize Agora');
      }
    };
    
    init();
    
    return () => {
      // Cleanup
      if (clientRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (clientRef.current as any).leave();
      }
    };
  }, [appId, isClientSide]);
  
  // Join channel
  const joinChannel = useCallback(async (channelName: string, token?: string, uid?: string | number) => {
    if (!clientRef.current) {
      setError('Client not initialized. Please wait...');
      return false;
    }
    
    try {
      setIsConnecting(true);
      setError(null);
      
      // Leave any existing channel first
      if (currentChannelRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (clientRef.current as any).leave();
      }
      
      // Join the channel
      console.log('[Agora] Joining channel:', channelName, 'with token:', token ? 'yes' : 'no');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const userUid = await (clientRef.current as any).join(
        appId,
        channelName,
        token || null,
        uid || null
      );
      
      currentChannelRef.current = channelName;
      console.log('Joined channel:', channelName, 'with uid:', userUid);
      
      // Create local tracks
      const [videoTrack, audioTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      
      // Store refs
      localVideoTrackRef.current = videoTrack;
      localAudioTrackRef.current = audioTrack;
      
      // Publish local tracks
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (clientRef.current as any).publish([videoTrack, audioTrack]);
      
      setLocalStream(videoTrack);
      setLocalAudio(audioTrack);
      
      console.log('Local stream published successfully');
      return true;
    } catch (err) {
      console.error('Error joining channel:', err);
      setError(err instanceof Error ? err.message : 'Failed to join channel');
      setIsConnecting(false);
      return false;
    }
  }, [appId]);
  
  // Leave channel
  const leaveChannel = useCallback(async () => {
    try {
      // Stop local tracks
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
      }
      if (localAudioTrackRef.current) {
        localAudioTrackRef.current.stop();
        localAudioTrackRef.current.close();
      }
      
      setLocalStream(null);
      setLocalAudio(null);
      
      // Leave the channel
      if (clientRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (clientRef.current as any).leave();
      }
      
      // Clear remote users
      setRemoteUsers(new Map());
      setIsConnected(false);
      setIsConnecting(false);
      currentChannelRef.current = null;
      
      console.log('Left channel');
    } catch (err) {
      console.error('Error leaving channel:', err);
    }
  }, []);
  
  // Toggle video
  const toggleVideo = useCallback(async () => {
    if (localVideoTrackRef.current) {
      const enabled = localVideoTrackRef.current.enabled;
      if (enabled) {
        localVideoTrackRef.current.setEnabled(false);
      } else {
        localVideoTrackRef.current.setEnabled(true);
      }
      return !enabled;
    }
    return false;
  }, []);
  
  // Toggle audio
  const toggleAudio = useCallback(async () => {
    if (localAudioTrackRef.current) {
      const enabled = localAudioTrackRef.current.enabled;
      if (enabled) {
        localAudioTrackRef.current.setEnabled(false);
      } else {
        localAudioTrackRef.current.setEnabled(true);
      }
      return !enabled;
    }
    return false;
  }, []);

  return {
    localStream,
    localAudio,
    remoteUsers,
    isConnected,
    isConnecting,
    error,
    joinChannel,
    leaveChannel,
    toggleVideo,
    toggleAudio,
  };
}
