-- Fix: Add UPDATE policy for users to update their own orders
-- Run this in Supabase SQL Editor

-- Drop existing update policy if exists
DROP POLICY IF EXISTS "Users can update own orders" ON public.orders;

-- Create new policy allowing users to update their own orders
CREATE POLICY "Users can update own orders" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id);

-- Also add DELETE policy for users to cancel their orders
DROP POLICY IF EXISTS "Users can delete own orders" ON public.orders;
CREATE POLICY "Users can delete own orders" ON public.orders
  FOR DELETE USING (auth.uid() = user_id);
