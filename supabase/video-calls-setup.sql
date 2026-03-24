-- Video Sessions Table for managing video call requests
-- Use IF NOT EXISTS to avoid errors if tables already exist

CREATE TABLE IF NOT EXISTS video_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'requested',
  session_token VARCHAR(255),
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Call Requests Table for real-time call notifications
CREATE TABLE IF NOT EXISTS call_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caller_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  call_type VARCHAR(20) DEFAULT 'video',
  status VARCHAR(20) DEFAULT 'ringing',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  answered_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration INTEGER DEFAULT 0
);

-- Enable RLS (only if not already enabled)
ALTER TABLE video_sessions ENABLE ROW LEVEL SECURITY;
-- Disable RLS for call_requests to allow anonymous access for real-time calls
ALTER TABLE call_requests DISABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate
DROP POLICY IF EXISTS "Users can view own video sessions" ON video_sessions;
DROP POLICY IF EXISTS "Users can insert own video sessions" ON video_sessions;
DROP POLICY IF EXISTS "Owners can update video sessions" ON video_sessions;

DROP POLICY IF EXISTS "Users can view own calls" ON call_requests;
DROP POLICY IF EXISTS "Users can create calls" ON call_requests;
DROP POLICY IF EXISTS "Users can update own calls" ON call_requests;

-- Create policies for video_sessions
CREATE POLICY "Users can view own video sessions" ON video_sessions
  FOR SELECT USING (auth.uid() = user_id OR auth.uid() = owner_id);

CREATE POLICY "Users can insert own video sessions" ON video_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners can update video sessions" ON video_sessions
  FOR UPDATE USING (auth.uid() = owner_id);

-- Create policies for call_requests
-- RLS disabled for call_requests
