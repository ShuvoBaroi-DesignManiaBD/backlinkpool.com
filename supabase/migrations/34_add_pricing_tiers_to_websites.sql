-- Add pricing_tiers to websites table
ALTER TABLE public.websites ADD COLUMN IF NOT EXISTS pricing_tiers jsonb DEFAULT '[]'::jsonb;
