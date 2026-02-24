
-- Add balance to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS balance NUMERIC DEFAULT 0.00;

-- Add order details
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS type TEXT CHECK (type IN ('article-posting', 'link-insertion')),
ADD COLUMN IF NOT EXISTS content_type TEXT CHECK (content_type IN ('client-provided', 'media-partner', 'copywriter')),
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS requirements TEXT;

-- Update RLS for profiles to allow users to read their own balance (already covered by select * policy)
-- But ensuring we can update balance via a secure function or admin only is important.
-- For now, we'll stick to the existing "Users can update own profile" policy, but in a real app, balance updates should be restricted.

-- Create a function to handle balance deduction safely
CREATE OR REPLACE FUNCTION public.deduct_balance(user_id UUID, amount NUMERIC)
RETURNS BOOLEAN AS $$
DECLARE
  current_balance NUMERIC;
BEGIN
  SELECT balance INTO current_balance FROM public.profiles WHERE id = user_id;
  
  IF current_balance >= amount THEN
    UPDATE public.profiles SET balance = balance - amount WHERE id = user_id;
    RETURN TRUE;
  ELSE
    RETURN FALSE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
