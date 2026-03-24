import { NextResponse } from 'next/server';

/**
 * SECURE WebRTC CONFIG API
 *
 * When METERED_API_KEY is set: fetches **fresh** short-lived TURN credentials
 * from the Metered REST API on every request.  Fresh tokens are the only
 * reliable fix for credential-expiry ICE failures on cross-network calls.
 *
 * When METERED_API_KEY is absent: falls back to static env-var credentials
 * (still better than hard-coding them in the client bundle).
 *
 * Set these env vars in Vercel / .env.local:
 *   METERED_API_KEY=<your metered api key>
 *   METERED_API_DOMAIN=tipashluxuries.metered.live   (optional, defaults below)
 *   TURN_USERNAME=<static fallback user>              (only used if no API key)
 *   TURN_CREDENTIAL=<static fallback credential>      (only used if no API key)
 */

const METERED_DOMAIN = process.env.METERED_API_DOMAIN;

/** Shape of what Metered returns from its /turn/credentials endpoint. */
interface MeteredServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

async function fetchMeteredServers(): Promise<MeteredServer[] | null> {
  const apiKey = process.env.METERED_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://${METERED_DOMAIN}/api/v1/turn/credentials?apiKey=${apiKey}`;
    const res = await fetch(url, {
      // Don't cache — credentials are time-limited
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    });

    if (!res.ok) {
      console.error(
        `[webrtc/config] Metered API returned ${res.status}. Falling back to static config.`,
      );
      return null;
    }

    return (await res.json()) as MeteredServer[];
  } catch (err) {
    console.error('[webrtc/config] Metered fetch error, using static fallback:', err);
    return null;
  }
}

export async function GET() {
  // --- Try live credentials first -----------------------------------------
  const meteredServers = await fetchMeteredServers();

  if (meteredServers && meteredServers.length > 0) {
    return NextResponse.json(
      {
        iceServers: meteredServers,
        iceCandidatePoolSize: 10,
        bundlePolicy: 'max-bundle',
        rtcpMuxPolicy: 'require',
      },
      // Never cache — each call must receive fresh credentials
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  // --- Static env-var fallback (no METERED_API_KEY set) --------------------
  const turn_user = process.env.TURN_USERNAME ?? '';
  const turn_cred = process.env.TURN_CREDENTIAL ?? '';

  const iceServers = [
    // STUN — free NAT traversal
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' },
    // TURN/UDP — fastest relay
    { urls: `turn:${METERED_DOMAIN}:80`, username: turn_user, credential: turn_cred },
    // TURN/TCP 80 — when ISP blocks UDP
    { urls: `turn:${METERED_DOMAIN}:80?transport=tcp`, username: turn_user, credential: turn_cred },
    // TURN/TCP 443 — corporate firewalls
    { urls: `turn:${METERED_DOMAIN}:443?transport=tcp`, username: turn_user, credential: turn_cred },
    // TURNS/TLS 443 — last-resort for DPI / enterprise
    { urls: `turns:${METERED_DOMAIN}:443`, username: turn_user, credential: turn_cred },
  ];

  return NextResponse.json(
    {
      iceServers,
      iceCandidatePoolSize: 10,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
