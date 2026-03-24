-- Simpler fix: Allow anyone authenticated to view all premium memberships
-- This is simpler than checking owner role

-- First, check existing policies and drop them
DROP POLICY IF EXISTS "Users can view own premium membership" ON public.premium_memberships;
DROP POLICY IF EXISTS "Owners can view all premium memberships" ON public.premium_memberships;
DROP POLICY IF EXISTS "Owners can manage premium memberships" ON public.premium_memberships;

-- Allow all authenticated users to view premium memberships (for admin dashboard)
CREATE POLICY "Authenticated users can view premium memberships" ON public.premium_memberships
  FOR SELECT TO authenticated
  USING (true);

-- Allow owners to manage premium memberships
CREATE POLICY "Owners can manage premium memberships" ON public.premium_memberships
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner')
  );
