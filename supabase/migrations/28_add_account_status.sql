
-- Add account_status column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS account_status TEXT CHECK (account_status IN ('active', 'suspended', 'blocked')) DEFAULT 'active';

-- Update existing profiles
UPDATE public.profiles SET account_status = 'active' WHERE account_status IS NULL;
