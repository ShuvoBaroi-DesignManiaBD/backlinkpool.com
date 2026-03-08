-- Add keywords and gap_analysis columns to projects table
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS keywords JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS gap_analysis JSONB DEFAULT '{}'::jsonb;
