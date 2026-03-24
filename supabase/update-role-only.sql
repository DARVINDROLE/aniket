-- Simple script to add role and update owner (run each line separately)

-- 1. Add role column if missing
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';

-- 2. Add is_blocked column if missing
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT false;

-- 3. Update your account to owner
UPDATE public.profiles SET role = 'owner' WHERE email = 'pawarraghav868@gmail.com';

-- 4. Show your profile to confirm
SELECT id, email, name, role FROM public.profiles WHERE email = 'pawarraghav868@gmail.com';
