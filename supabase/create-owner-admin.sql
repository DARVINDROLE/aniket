-- =============================================
-- CREATE OWNER ADMIN ACCOUNT
-- =============================================
-- Run this script in Supabase SQL Editor to create an owner admin account

-- Option 1: If you already have a user in auth.users, update their role to 'owner'
-- Replace 'YOUR_USER_ID' with the actual user ID from auth.users
/*
UPDATE public.profiles 
SET role = 'owner' 
WHERE id = 'YOUR_USER_ID';
*/

-- Option 2: Create a demo owner account (you'll need to create the auth user separately)
-- After creating the user through the signup page, run:
/*
UPDATE public.profiles 
SET role = 'owner' 
WHERE email = 'your-admin-email@example.com';
*/

-- =============================================
-- QUICK FIX: Update all existing profiles to owner (for testing)
-- =============================================
-- WARNING: This will make ALL users owners - only use for testing!

-- UPDATE public.profiles SET role = 'owner';

-- =============================================
-- CHECK CURRENT USERS
-- =============================================
-- Run this to see all users in the system

-- SELECT id, email, name, role FROM public.profiles;
