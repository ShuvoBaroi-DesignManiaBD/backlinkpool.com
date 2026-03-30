-- Add publishers column to backlink_plans to support multiple freelancer selections
ALTER TABLE public.backlink_plans ADD COLUMN IF NOT EXISTS publishers jsonb;
