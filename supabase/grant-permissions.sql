-- Run this in Supabase SQL Editor to grant permissions

-- Grant permissions to authenticated users
GRANT ALL ON public.orders TO authenticated;
GRANT ALL ON public.order_items TO authenticated;

-- Make sure RLS allows users to insert
-- If policies exist, this should work. Let's check:
SELECT policyname, cmd FROM pg_policies WHERE tablename IN ('orders', 'order_items');
