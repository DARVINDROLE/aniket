-- Add notification columns to profiles table for push notifications
-- Run this migration in your Supabase SQL editor

-- Add FCM token column
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS fcm_token TEXT;

-- Add notification enabled column
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS notification_enabled BOOLEAN DEFAULT true;

-- Create index for faster queries on fcm_token
CREATE INDEX IF NOT EXISTS idx_profiles_fcm_token 
ON profiles(fcm_token) 
WHERE fcm_token IS NOT NULL;

-- Create index for owner queries
CREATE INDEX IF NOT EXISTS idx_profiles_role 
ON profiles(role);

-- Enable RLS on the new columns
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to update their own notification settings
CREATE POLICY "Users can update own notification settings"
ON profiles
FOR UPDATE
USING (auth.uid() = id);

-- Create policy to allow service role to read all notification settings
CREATE POLICY "Service role can read all notification settings"
ON profiles
FOR SELECT
USING (true);
