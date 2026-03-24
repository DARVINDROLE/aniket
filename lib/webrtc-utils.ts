/**
 * WebRTC High-Performance Utilities
 * Optimized for Luxury Customer Support (Tipash)
 */

/**
 * STUN-only fallback config used **only** when /api/webrtc/config is
 * unreachable.  TURN credentials must never be hardcoded in the client
 * bundle — they expire and become a debugging nightmare.
 * The real, fresh TURN config is always fetched from the server route.
 */
export const RTC_CONFIG_DEFAULT: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
  iceCandidatePoolSize: 10,
  iceTransportPolicy: 'all',
  bundlePolicy: 'max-bundle',
};

/**
 * Applies HD and Network Priority optimizations to a specific track.
 * This ensures the video stays crisp and is prioritized by the browser.
 */
export const applyTrackOptimizations = async (sender: RTCRtpSender, track: MediaStreamTrack) => {
  if (track.kind === 'video') {
    try {
      const params = sender.getParameters();
      if (!params.encodings) {
        params.encodings = [{}];
      }
      
      // Force HD Bitrate (2.5 Mbps ideal for product viewing)
      params.encodings[0].maxBitrate = 2500000;
      
      // Set high network priority - tells browser to prioritize these packets
      params.encodings[0].networkPriority = 'high';
      
      // QUALITY OVER SPEED: Maintain resolution even if frame rate drops
      // This is better for showing jewelry details than a blurry 60fps feed.
      params.degradationPreference = 'maintain-resolution';
      
      await sender.setParameters(params);
      console.log(`[WebRTC] Optimizations applied to ${track.kind} track`);
    } catch (e) {
      console.warn('[WebRTC] HD optimizations not supported by this browser', e);
    }
  }
};

/**
 * Swaps a track in an active PeerConnection without renegotiation.
 * Used for switching cameras or muting/unmuting "hotly".
 */
export const hotSwapTrack = async (pc: RTCPeerConnection, newTrack: MediaStreamTrack) => {
  const sender = pc.getSenders().find(s => s.track?.kind === newTrack.kind);
  if (sender) {
    await sender.replaceTrack(newTrack);
    return true;
  }
  return false;
};

/**
 * Formats a list of ICE servers for the PeerConnection.
 */
export const getIceConfig = (iceServers?: RTCIceServer[]): RTCConfiguration => ({
  ...RTC_CONFIG_DEFAULT,
  iceServers: iceServers || RTC_CONFIG_DEFAULT.iceServers,
});
