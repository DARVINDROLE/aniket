'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Maximize, 
  Settings,
  Shield,
  Minimize2,
  RefreshCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfessionalVideoCallProps {
  readonly localStream: MediaStream | null;
  readonly remoteStream: MediaStream | null;
  readonly isConnected: boolean;
  readonly callStatus: string;
  readonly callDuration: number;
  readonly isAudioOn: boolean;
  readonly isVideoOn: boolean;
  readonly callerName: string;
  readonly isIncoming: boolean;
  readonly error: string | null;
  readonly onToggleVideo: () => void;
  readonly onToggleAudio: () => void;
  readonly onAnswerCall: () => void;
  readonly onEndCall: () => void;
  readonly onMinimize: () => void;
  // The hook exposes this ref so srcObject can be set without waiting for React re-render
  readonly remoteVideoRef: React.RefObject<HTMLVideoElement | null>;
  readonly devices?: MediaDeviceInfo[];
  readonly selectedVideoId?: string;
  readonly selectedAudioId?: string;
  readonly selectedSpeakerId?: string;
  readonly onSwitchDevice?: (type: 'video' | 'audio' | 'speaker', id: string) => void;
}

export const ProfessionalVideoCall: React.FC<ProfessionalVideoCallProps> = ({
  localStream,
  remoteStream,
  isConnected,
  callStatus,
  callDuration,
  isAudioOn,
  isVideoOn,
  callerName,
  isIncoming,
  error,
  onToggleVideo,
  onToggleAudio,
  onAnswerCall,
  onEndCall,
  onMinimize,
  remoteVideoRef,
  devices = [],
  selectedVideoId,
  selectedAudioId,
  selectedSpeakerId,
  onSwitchDevice
}) => {
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);

  // IMPORTANT: remoteVideoRef is passed IN from the parent/hook — do NOT create a local one.
  // The hook writes srcObject directly to this ref when ontrack fires,
  // which bypasses React's render cycle and prevents the "black video" race condition.
  useEffect(() => {
    const video = remoteVideoRef.current;
    if (!video) return;
    if (remoteStream) {
      if (video.srcObject !== remoteStream) {
        video.srcObject = remoteStream;
      }
      video.play().catch(e => {
        console.warn('[WebRTC] Remote play pending/failed:', e.message);
      });
    } else {
      video.srcObject = null;
    }
  }, [remoteStream, remoteVideoRef]);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch(e => {
          console.warn('[WebRTC] Local play pending/failed:', e.message);
      });
    }
  }, [localStream]);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    controlsTimeout.current = setTimeout(() => {
      if (isConnected) setShowControls(false);
    }, 3000);
  };

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(console.error);
    } else {
      containerRef.current.requestFullscreen().catch(console.error);
    }
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      aria-label="Video Call Interface"
      className="fixed inset-0 pointer-events-none z-[9999] flex items-center justify-center font-sans overflow-hidden"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className={`pointer-events-auto relative bg-slate-950/90 backdrop-blur-3xl border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col transition-all duration-500 ${
          isFullscreen 
            ? 'w-full h-full rounded-none border-0' 
            : 'w-[95vw] h-[85vh] max-w-6xl max-h-[800px] rounded-[3rem]'
        }`}
      >
        {/* Background/Remote Video — ALWAYS in the DOM, never conditionally unmounted.
            Conditional rendering was the primary cause of black video: the <video> element
            didn't exist when ontrack fired, so srcObject could not be attached.
            CSS controls visibility instead. */}
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
          {/* Remote video — always mounted, shown when stream is active */}
          <video
            id="remoteVideo"
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
            style={{
              transform: 'scaleX(-1)',
              WebkitTransform: 'scaleX(-1)',
              willChange: 'transform',
              // Hide (but keep mounted) when no stream — preserves the DOM node so
              // srcObject can be set before React has re-rendered
              visibility: (isConnected && remoteStream) ? 'visible' : 'hidden',
            }}
          >
            <track kind="captions" />
          </video>

          {/* Placeholder shown when no remote stream / camera paused */}
          {(!isConnected || !remoteStream || !remoteStream.getVideoTracks().some(t => t.enabled)) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-8">
              <div className="relative">
                <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-indigo-500/20 via-amber-500/20 to-purple-500/20 flex items-center justify-center border border-white/10 shadow-2xl overflow-hidden group">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                  <span className="text-white text-6xl font-thin tracking-tighter z-10 uppercase">
                    {(callerName || 'U').charAt(0)}
                  </span>
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 animate-ping" />
              </div>
              <div className="text-center space-y-3">
                <h3 className="text-white text-3xl font-light tracking-tight">{callerName}</h3>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" />
                  <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.5em]">
                    {isConnected ? 'Camera Paused' : (isIncoming ? 'Incoming Invitation' : callStatus.toUpperCase())}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Subtle Gradient Overlay */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
        </div>

        {/* Local Preview (Floating Inset) */}
        {localStream && (
          <motion.div 
            drag
            dragConstraints={containerRef}
            className="absolute bottom-32 right-8 w-48 h-64 md:w-56 md:h-72 rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-slate-900 z-10 group cursor-grab active:cursor-grabbing"
          >
            {isVideoOn ? (
              <video 
                id="localVideo"
                ref={localVideoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
                style={{
                  transform: 'scaleX(-1)',
                  WebkitTransform: 'scaleX(-1)',
                  willChange: 'transform'
                }}
              >
                 <track kind="captions" />
              </video>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 gap-3">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <VideoOff className="text-white/40" size={24} />
                </div>
                <p className="text-[10px] text-white/40 font-black uppercase tracking-widest">Video Off</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute bottom-4 left-4 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="text-[10px] text-white font-bold uppercase tracking-widest">Self View</p>
            </div>
          </motion.div>
        )}

        {/* Top Bar Navigation */}
        <div className="absolute top-0 left-0 right-0 p-8 flex items-center justify-between z-20">
          <div className="flex items-center gap-4">
            <div className="bg-white/5 backdrop-blur-2xl px-5 py-2.5 rounded-2xl border border-white/10 flex items-center gap-4 shadow-xl">
              <div className="relative">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                <div className="absolute inset-0 w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
              </div>
              <span className="text-white text-base font-bold tabular-nums tracking-tight">{formatTime(callDuration)}</span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-amber-500/10 backdrop-blur-xl border border-amber-500/20 rounded-xl">
              <Shield size={14} className="text-amber-500" />
              <span className="text-amber-500/80 text-[10px] font-black uppercase tracking-widest">End-to-End Encrypted</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={onMinimize}
              className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 text-white rounded-2xl backdrop-blur-2xl border border-white/10 transition-all hover:scale-105 active:scale-95"
              title="Minimize"
            >
              <Minimize2 size={20} />
            </button>
            <button 
              onClick={toggleFullscreen}
              className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 text-white rounded-2xl backdrop-blur-2xl border border-white/10 transition-all hover:scale-105 active:scale-95"
              title="Fullscreen"
            >
              <Maximize size={20} />
            </button>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`w-12 h-12 flex items-center justify-center rounded-2xl backdrop-blur-2xl border transition-all hover:scale-105 active:scale-95 ${showSettings ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20' : 'bg-white/5 text-white border-white/10 hover:bg-white/10'}`}
              title="Devices Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Bottom Professional Control Island */}
        <AnimatePresence>
          {showControls && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-8">
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="bg-black/40 backdrop-blur-3xl p-4 rounded-[2.5rem] border border-white/10 shadow-2xl flex items-center justify-between gap-4"
              >
            <div className="flex items-center gap-3">
              <button 
                onClick={onToggleAudio}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isAudioOn ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-red-500 text-white shadow-lg shadow-red-500/20'}`}
              >
                {isAudioOn ? <Mic size={24}/> : <MicOff size={24}/>}
              </button>
              <button 
                onClick={onToggleVideo}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isVideoOn ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-red-500 text-white shadow-lg shadow-red-500/20'}`}
              >
                {isVideoOn ? <VideoIcon size={24}/> : <VideoOff size={24}/>}
              </button>

              {/* Quick Flip Camera Button for multi-cam devices */}
              {devices.filter(d => d.kind === 'videoinput').length > 1 && (
                <button 
                  onClick={() => {
                    const cams = devices.filter(d => d.kind === 'videoinput');
                    const nextIndex = (cams.findIndex(c => c.deviceId === selectedVideoId) + 1) % cams.length;
                    onSwitchDevice?.('video', cams[nextIndex].deviceId);
                  }}
                  className="w-14 h-14 rounded-2xl bg-white/5 text-white hover:bg-white/10 flex items-center justify-center transition-all"
                  title="Flip Camera"
                >
                  <RefreshCcw size={22} />
                </button>
              )}
            </div>

            {isIncoming && !isConnected ? (
              <div className="flex items-center gap-4">
                <button 
                  onClick={onEndCall}
                  className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-500/30 transition-all hover:scale-105 active:scale-95"
                >
                  Decline
                </button>
                <button 
                  onClick={onAnswerCall}
                  className="px-10 py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-green-500/30 transition-all hover:scale-105 active:scale-95"
                >
                  Accept Call
                </button>
              </div>
            ) : (
              <button 
                onClick={onEndCall}
                className="group px-10 py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-red-500/30"
              >
                <PhoneOff size={20} className="group-hover:rotate-12 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest">End Session</span>
              </button>
            )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-24 left-1/2 -translate-x-1/2 bg-red-500/90 backdrop-blur-md px-6 py-2 rounded-xl border border-white/10 shadow-lg z-50 flex items-center gap-3"
            >
              <Shield size={16} className="text-white" />
              <p className="text-white text-[10px] font-black uppercase tracking-widest">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95, x: 20 }}
              className="absolute top-24 right-8 w-80 bg-slate-900/95 backdrop-blur-3xl border border-white/10 p-6 rounded-3xl shadow-2xl z-50 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h4 className="text-white font-bold tracking-tight">Audio & Video</h4>
                <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white transition-colors">
                  <Minimize2 size={18} />
                </button>
              </div>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                <div className="space-y-2">
                  <label htmlFor="cameraId" className="text-amber-500/60 text-[9px] font-black uppercase tracking-widest block px-1">Camera</label>
                  <select 
                    id="cameraId"
                    value={selectedVideoId}
                    onChange={(e) => onSwitchDevice?.('video', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 appearance-none"
                  >
                    {devices.filter(d => d.kind === 'videoinput').map(d => (
                      <option key={d.deviceId} value={d.deviceId} className="bg-slate-900">{d.label || 'Default Camera'}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="micId" className="text-amber-500/60 text-[9px] font-black uppercase tracking-widest block px-1">Microphone</label>
                  <select 
                    id="micId"
                    value={selectedAudioId}
                    onChange={(e) => onSwitchDevice?.('audio', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 appearance-none"
                  >
                    {devices.filter(d => d.kind === 'audioinput').map(d => (
                      <option key={d.deviceId} value={d.deviceId} className="bg-slate-900">{d.label || 'Default Mic'}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="speakerId" className="text-amber-500/60 text-[9px] font-black uppercase tracking-widest block px-1">Speaker</label>
                  <select 
                    id="speakerId"
                    value={selectedSpeakerId}
                    onChange={(e) => onSwitchDevice?.('speaker', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 appearance-none"
                  >
                    {devices.filter(d => d.kind === 'audiooutput').map(d => (
                      <option key={d.deviceId} value={d.deviceId} className="bg-slate-900">{d.label || 'Default Speaker'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
