-- Simple query to check if there are any chat rooms
-- Run this to see all chat rooms

SELECT 
  cr.id,
  cr.user_id,
  cr.owner_id,
  cr.is_active,
  cr.last_message_at,
  cr.created_at,
  u1.email as user_email,
  u2.email as owner_email
FROM chat_rooms cr
LEFT JOIN auth.users u1 ON cr.user_id = u1.id
LEFT JOIN auth.users u2 ON cr.owner_id = u2.id
ORDER BY cr.created_at DESC;

-- Also check if there are any users
SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC LIMIT 10;
