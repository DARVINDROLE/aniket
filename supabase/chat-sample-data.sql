-- Insert sample chat rooms and messages for testing
-- Run this to create sample conversations

-- First, let's just create a simple chat room and message for testing
-- This will work regardless of existing data

-- Get an admin user ID
DO $$
DECLARE
  admin_id UUID;
  user_id UUID;
BEGIN
  -- Get the admin user
  SELECT id INTO admin_id 
  FROM auth.users 
  WHERE email LIKE '%admin%' 
  LIMIT 1;
  
  -- Get a regular user
  SELECT id INTO user_id 
  FROM auth.users 
  WHERE email NOT LIKE '%admin%' 
  LIMIT 1;
  
  -- If we found both, create a chat room
  IF admin_id IS NOT NULL AND user_id IS NOT NULL THEN
    -- Insert chat room (ignore if exists)
    INSERT INTO chat_rooms (user_id, owner_id, is_active, last_message_at, created_at)
    VALUES (user_id, admin_id, true, NOW(), NOW())
    ON CONFLICT DO NOTHING;
    
    -- Insert sample message
    INSERT INTO chat_messages (room_id, sender_id, message, created_at)
    SELECT 
      cr.id,
      cr.user_id,
      'Hi, I have a question about your jewelry collection',
      NOW() - INTERVAL '30 minutes'
    FROM chat_rooms cr
    WHERE cr.user_id = user_id AND cr.owner_id = admin_id
    ON CONFLICT DO NOTHING;
    
    -- Insert admin response
    INSERT INTO chat_messages (room_id, sender_id, message, created_at)
    SELECT 
      cr.id,
      admin_id,
      'Hello! How can I help you today?',
      NOW() - INTERVAL '25 minutes'
    FROM chat_rooms cr
    WHERE cr.user_id = user_id AND cr.owner_id = admin_id
    ON CONFLICT DO NOTHING;
    
    -- Insert another user message
    INSERT INTO chat_messages (room_id, sender_id, message, created_at)
    SELECT 
      cr.id,
      cr.user_id,
      'Do you have this in 22k gold?',
      NOW() - INTERVAL '20 minutes'
    FROM chat_rooms cr
    WHERE cr.user_id = user_id AND cr.owner_id = admin_id
    ON CONFLICT DO NOTHING;
    
    -- Update last_message_at
    UPDATE chat_rooms 
    SET last_message_at = NOW() - INTERVAL '20 minutes'
    WHERE user_id = user_id AND owner_id = admin_id;
    
    RAISE NOTICE 'Sample chat created successfully!';
  ELSE
    RAISE NOTICE 'Could not find admin or user accounts';
  END IF;
END $$;
