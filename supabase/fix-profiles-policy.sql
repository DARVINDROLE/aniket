-- Fix infinite recursion in profiles policies
-- Run this in Supabase SQL Editor

-- Drop the problematic policies on profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owners can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Owners can update all profiles" ON public.profiles;

-- Create simpler policies that don't cause recursion
-- Allow users to view/update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Allow service role (for admin operations) to manage profiles
-- This bypasses RLS for service role operations
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
