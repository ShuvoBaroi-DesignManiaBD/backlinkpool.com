-- Add name and SEO metrics columns to project_landing_pages
ALTER TABLE project_landing_pages 
ADD COLUMN IF NOT EXISTS name TEXT,
ADD COLUMN IF NOT EXISTS seo_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS title_tag TEXT,
ADD COLUMN IF NOT EXISTS meta_description TEXT,
ADD COLUMN IF NOT EXISTS h1_tag TEXT,
ADD COLUMN IF NOT EXISTS load_time DECIMAL(5, 2),
ADD COLUMN IF NOT EXISTS analysis_status TEXT DEFAULT 'pending';

-- Create table for storing detailed page analysis results if needed
-- For now, we'll store key metrics directly on the landing page record
