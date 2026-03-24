-- Fix RLS policy to allow owners to view all premium memberships
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own premium membership" ON public.premium_memberships;
DROP POLICY IF EXISTS "Owners can manage premium memberships" ON public.premium_memberships;

-- Create new policies
-- Allow users to view their own premium membership
CREATE POLICY "Users can view own premium membership" ON public.premium_memberships
  FOR SELECT USING (auth.uid() = user_id);

-- Allow owners to view all premium memberships
CREATE POLICY "Owners can view all premium memberships" ON public.premium_memberships
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner')
  );

-- Allow owners to manage (insert, update, delete) premium memberships
CREATE POLICY "Owners can manage premium memberships" ON public.premium_memberships
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner')
  );
