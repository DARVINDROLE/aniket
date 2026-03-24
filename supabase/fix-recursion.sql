-- Fix infinite recursion in profiles RLS policies
-- Run this in Supabase SQL Editor

-- First, let's see what policies exist
-- SELECT policyname, cmd FROM pg_policies WHERE tablename = 'profiles';

-- Drop all existing policies on profiles that cause recursion
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owners can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Owners can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

-- Recreate simple policies without recursion
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow service role to bypass RLS (for admin operations)
-- This is handled at the application level using service_role key

-- Verify the fix
-- SELECT policyname, cmd FROM pg_policies WHERE tablename = 'profiles';
