-- Create WebRTC signaling table for peer-to-peer video calls

CREATE TABLE IF NOT EXISTS webrtc_signaling (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id TEXT NOT NULL,
  sdp JSONB,
  ice_candidate JSONB,
  type TEXT NOT NULL CHECK (type IN ('offer', 'answer', 'ice-candidate')),
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE webrtc_signaling ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read and insert signaling data (for video calls)
CREATE POLICY "Allow read signaling" ON webrtc_signaling
  FOR SELECT USING (true);

CREATE POLICY "Allow insert signaling" ON webrtc_signaling
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow delete signaling" ON webrtc_signaling
  FOR DELETE USING (true);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_webrtc_signaling_call_id ON webrtc_signaling(call_id);
