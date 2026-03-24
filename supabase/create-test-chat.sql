-- Simple script to create a test chat room
-- Run this to create a sample conversation

-- First check what users exist
SELECT id, email FROM auth.users;

-- Then manually create a chat room (replace the IDs below)
-- Get your admin ID and a user ID from the query above

INSERT INTO chat_rooms (user_id, owner_id, is_active, last_message_at, created_at)
VALUES (
  -- Replace this with a regular user's ID from your users table
  (SELECT id FROM auth.users WHERE email NOT LIKE '%admin%' LIMIT 1),
  -- Replace this with your admin's ID
  (SELECT id FROM auth.users WHERE email LIKE '%admin%' LIMIT 1),
  true,
  NOW(),
  NOW()
);

-- Then insert a test message
INSERT INTO chat_messages (room_id, sender_id, message, created_at)
VALUES (
  (SELECT id FROM chat_rooms ORDER BY created_at DESC LIMIT 1),
  (SELECT id FROM auth.users WHERE email NOT LIKE '%admin%' LIMIT 1),
  'Hello, I have a question about your jewelry!',
  NOW()
);
