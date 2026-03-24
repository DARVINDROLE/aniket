'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useNotifications } from '@/lib/notifications';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useUnifiedWebRTC, IncomingCallSignalData } from '@/lib/useUnifiedWebRTC';
import { getSocket, registerUser, onIncomingVideoCall, removeIncomingVideoCallListener, acceptCallSignal } from '@/lib/socket';
import { ProfessionalVideoCall } from '@/app/components/ProfessionalVideoCall';

interface VideoCallContextType {
  readonly startCall: (roomId: string) => Promise<void>;
  readonly answerCall: (roomId: string) => Promise<void>;
  readonly endCall: () => void;
  readonly callStatus: string;
  readonly callDuration: number;
  readonly localStream: MediaStream | null;
  readonly remoteStream: MediaStream | null;
  readonly isAudioOn: boolean;
  readonly isVideoOn: boolean;
  readonly toggleAudio: () => void;
  readonly toggleVideo: () => void;
  readonly isMinimized: boolean;
  readonly setIsMinimized: (m: boolean) => void;
  readonly activeRoomId: string | null;
  readonly callerName: string;
  readonly setCallerName: (n: string) => void;
  readonly showGlobalModal: boolean;
  readonly setShowGlobalModal: (s: boolean) => void;
  readonly error: string | null;
}

const VideoCallContext = createContext<VideoCallContextType | null>(null);

export const useVideoCall = () => {
  const context = useContext(VideoCallContext);
  if (!context) throw new Error('useVideoCall must be used within VideoCallProvider');
  return context;
};

const PortalContainer: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);
  if (!mounted) return null;
  return createPortal(children, document.body);
};

const MiniCallUI: React.FC<{ readonly localStream: MediaStream | null; readonly remoteStream: MediaStream | null; readonly onMaximize: () => void; readonly onEndCall: () => void }> = ({ localStream, remoteStream, onMaximize, onEndCall }) => {
  const localRef = useRef<HTMLVideoElement>(null);
  const remoteRef = useRef<HTMLVideoElement>(null);

  useEffect(() => { if (localRef.current && localStream) localRef.current.srcObject = localStream; }, [localStream]);
  useEffect(() => { if (remoteRef.current && remoteStream) remoteRef.current.srcObject = remoteStream; }, [remoteStream]);

  return (
    <motion.div 
      drag
      initial={{ opacity: 0, scale: 0.9, y: 100 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 100 }}
      className="fixed bottom-8 right-8 w-64 h-40 bg-slate-900 rounded-3xl shadow-2xl border border-white/10 z-[10000] overflow-hidden group cursor-move"
    >
       <video 
         ref={remoteRef} 
         autoPlay 
         playsInline 
         muted // Added to assist with mobile autoplay policies
         className="w-full h-full object-cover"
         style={{ transform: 'scaleX(-1)', WebkitTransform: 'scaleX(-1)', willChange: 'transform' }}
       >
         <track kind="captions" />
       </video>
       <div className="absolute top-2 right-2 w-20 h-14 bg-black rounded-xl overflow-hidden border border-white/5">
         <video 
           ref={localRef} 
           autoPlay 
           playsInline 
           muted 
           className="w-full h-full object-cover"
           style={{ transform: 'scaleX(-1)', WebkitTransform: 'scaleX(-1)', willChange: 'transform' }}
         >
           <track kind="captions" />
         </video>
       </div>
       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
         <button onClick={onMaximize} className="p-3 bg-white/20 hover:bg-white/30 rounded-2xl text-white backdrop-blur-md">Maximize</button>
         <button onClick={onEndCall} className="p-3 bg-red-500/80 hover:bg-red-600 rounded-2xl text-white backdrop-blur-md">End</button>
       </div>
    </motion.div>
  );
};

interface VideoCallProviderProps {
  readonly children: React.ReactNode;
}

export const VideoCallProvider: React.FC<VideoCallProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { playCallRingtone, stopCallRingtone } = useNotifications();
  const [mounted, setMounted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [incomingCall, setIncomingCall] = useState<IncomingCallSignalData | null>(null);
  const [callerName, setCallerName] = useState('Luxury Support');
  const [showGlobalModal, setShowGlobalModal] = useState(false);
  const registrationRef = useRef<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => {
      clearTimeout(t);
      setMounted(false);
    };
  }, []);

  const rtc = useUnifiedWebRTC({
    roomId: activeRoomId || '',
    userId: user?.id || '',
    userName: user?.user_metadata?.name || user?.email || 'Guest',
    isAdmin: !!(user?.email?.includes('admin') || user?.user_metadata?.role === 'admin' || user?.email === 'pawarraghav868@gmail.com'),
    onRemoteStream: () => {
        console.log('[MANAGER] Remote stream received, sync status.');
    },
    onCallConnected: () => {
        console.log('[MANAGER] Call connected, stopping ringtone.');
        stopCallRingtone();
        setShowGlobalModal(true);
    },
    onCallEnded: (reason) => {
        console.log('[MANAGER] Call ended:', reason);
        stopCallRingtone();
        setIncomingCall(null);
        setActiveRoomId(null);
        setShowGlobalModal(false);
    }
  });

  const startCall = useCallback(async (roomId: string) => {
    console.log('[MANAGER] Starting outbound call:', roomId);
    setShowGlobalModal(true);
    setIsMinimized(false);
    setActiveRoomId(roomId);
    await rtc.startCall(roomId);
  }, [rtc]);

  const answerCall = useCallback(async (roomId: string) => {
    if (!user || !incomingCall) {
      console.warn('[MANAGER] Answer call failed: User or Incoming data missing.');
      return;
    }
    console.log('[MANAGER] Admin picking up call:', roomId);
    stopCallRingtone();
    setActiveRoomId(roomId);
    setIsMinimized(false);
    setShowGlobalModal(true);
    const callerId = incomingCall.callerId;
    setIncomingCall(null);
    acceptCallSignal({ roomId, adminId: user.id, callerId });
    await rtc.answerCall(roomId);
  }, [rtc, stopCallRingtone, user, incomingCall]);

  const endCall = useCallback(() => {
    console.log('[MANAGER] Local user terminating call.');
    stopCallRingtone();
    rtc.endCall();
    setIncomingCall(null);
    setActiveRoomId(null);
    setShowGlobalModal(false);
  }, [rtc, stopCallRingtone]);

  // Handle Identity & Role Sync
  useEffect(() => {
    if (user) {
      const isAdmin = !!(user.email?.includes('admin') || user.user_metadata?.role === 'admin' || user.email === 'pawarraghav868@gmail.com');
      const regKey = `${user.id}-${isAdmin}`;
      
      if (registrationRef.current !== regKey) {
          console.log(`[MANAGER] Identity Synced: ${user.id} (isAdmin: ${isAdmin})`);
          registerUser(user.id, isAdmin);
          registrationRef.current = regKey;
      }
      
      const socket = getSocket();
      const onConnect = () => {
          console.log('[MANAGER] Socket Reconnected, re-registering.');
          registerUser(user.id, isAdmin);
      };
      socket.on('connect', onConnect);
      return () => { socket.off('connect', onConnect); };
    }
  }, [user]);

  // Handle Global Incoming Call Signal
  useEffect(() => {
    onIncomingVideoCall((data) => {
      console.log('[MANAGER] INCOMING VIDEO CALL SIGNAL RECEIVED:', data);
      
      // Busy check
      if (rtc.callStatus !== 'idle' && rtc.callStatus !== 'ended') {
          console.log('[MANAGER] Busy, ignoring call ping.');
          return;
      }
      
      setIncomingCall(data);
      setCallerName(data.callerName);
      setActiveRoomId(data.roomId);
      rtc.reset(); // 🔥 Re-idle the hook to clear "ENDED" status from previous call
      playCallRingtone();
      setShowGlobalModal(true);
    });
    
    return () => {
        console.log('[MANAGER] Removing incoming call listener.');
        removeIncomingVideoCallListener();
    };
  }, [rtc, playCallRingtone]);

  const isCallActive = rtc.callStatus !== 'idle' && rtc.callStatus !== 'ended';
  const showMiniPlayer = mounted && isCallActive && isMinimized;
  const showFullModal = mounted && !isMinimized && (isCallActive || !!incomingCall || showGlobalModal);

  const value = useMemo(() => ({
    ...rtc,
    startCall,
    answerCall,
    endCall,
    isMinimized,
    setIsMinimized,
    activeRoomId,
    callerName,
    setCallerName,
    showGlobalModal,
    setShowGlobalModal
  }), [rtc, startCall, answerCall, endCall, isMinimized, activeRoomId, callerName, showGlobalModal]);

  return (
    <VideoCallContext.Provider value={value}>
      {children}

      <AnimatePresence mode="wait">
        {showFullModal && (
          <PortalContainer key="global-full-modal">
             <ProfessionalVideoCall
                localStream={rtc.localStream}
                remoteStream={rtc.remoteStream}
                isConnected={rtc.callStatus === 'connected'}
                callStatus={rtc.callStatus}
                callDuration={rtc.callDuration}
                isAudioOn={rtc.isAudioOn}
                isVideoOn={rtc.isVideoOn}
                callerName={callerName}
                isIncoming={!!incomingCall && (rtc.callStatus === 'idle' || rtc.callStatus === 'ended' || rtc.callStatus === 'ringing')}
                error={rtc.error}
                onToggleVideo={rtc.toggleVideo}
                onToggleAudio={rtc.toggleAudio}
                onAnswerCall={() => answerCall(activeRoomId || '')}
                onEndCall={endCall}
                onMinimize={() => setIsMinimized(true)}
                remoteVideoRef={rtc.remoteVideoRef}
                devices={rtc.devices}
                selectedVideoId={rtc.selectedVideoId}
                selectedAudioId={rtc.selectedAudioId}
                selectedSpeakerId={rtc.selectedSpeakerId}
                onSwitchDevice={rtc.switchDevice}
             />
          </PortalContainer>
        )}

        {showMiniPlayer && (
          <PortalContainer key="global-mini-player">
             <MiniCallUI 
                localStream={rtc.localStream}
                remoteStream={rtc.remoteStream}
                onMaximize={() => setIsMinimized(false)} 
                onEndCall={endCall}
             />
          </PortalContainer>
        )}
      </AnimatePresence>
    </VideoCallContext.Provider>
  );
};
