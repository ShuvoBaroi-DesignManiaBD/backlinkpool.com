-- Fix missing columns in project_landing_pages
-- This migration ensures all SEO metric columns exist, adding them if they are missing.

DO $$
BEGIN
    -- 1. internal_links_count
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'internal_links_count') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN internal_links_count INTEGER DEFAULT 0;
    END IF;

    -- 2. external_links_count
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'external_links_count') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN external_links_count INTEGER DEFAULT 0;
    END IF;

    -- 3. broken_resources
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'broken_resources') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN broken_resources BOOLEAN DEFAULT false;
    END IF;

    -- 4. broken_links
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'broken_links') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN broken_links BOOLEAN DEFAULT false;
    END IF;

    -- 5. duplicate_title
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'duplicate_title') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN duplicate_title BOOLEAN DEFAULT false;
    END IF;

    -- 6. duplicate_description
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'duplicate_description') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN duplicate_description BOOLEAN DEFAULT false;
    END IF;

    -- 7. duplicate_content
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'duplicate_content') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN duplicate_content BOOLEAN DEFAULT false;
    END IF;

    -- 8. size
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'size') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN size INTEGER DEFAULT 0;
    END IF;

    -- 9. cache_control_cachable
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_landing_pages' AND column_name = 'cache_control_cachable') THEN
        ALTER TABLE public.project_landing_pages ADD COLUMN cache_control_cachable BOOLEAN DEFAULT false;
    END IF;

END
$$;
