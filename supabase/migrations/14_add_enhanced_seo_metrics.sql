-- Add new columns for enhanced SEO metrics to project_landing_pages
ALTER TABLE public.project_landing_pages
ADD COLUMN IF NOT EXISTS internal_links_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS external_links_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS broken_resources BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS broken_links BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS duplicate_title BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS duplicate_description BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS duplicate_content BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS size INTEGER DEFAULT 0, -- page size in bytes
ADD COLUMN IF NOT EXISTS cache_control_cachable BOOLEAN DEFAULT false;

-- Add indexes for common queries if needed
CREATE INDEX IF NOT EXISTS idx_project_landing_pages_project_id ON public.project_landing_pages(project_id);
