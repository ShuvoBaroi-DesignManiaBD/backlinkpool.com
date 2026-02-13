-- Ensure project_landing_pages table exists
CREATE TABLE IF NOT EXISTS public.project_landing_pages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  name TEXT,
  budget DECIMAL(10, 2) DEFAULT 0.00,
  seo_score INTEGER DEFAULT 0,
  title_tag TEXT,
  meta_description TEXT,
  h1_tag TEXT,
  load_time DECIMAL(5, 2),
  analysis_status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure project_competitors table exists (often used alongside landing pages)
CREATE TABLE IF NOT EXISTS public.project_competitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  domain_authority INTEGER,
  backlinks_count INTEGER,
  spam_score INTEGER,
  avg_traffic INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.project_landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_competitors ENABLE ROW LEVEL SECURITY;

-- Re-create policies to ensure they exist and are correct
DO $$
BEGIN
    -- Landing Pages Policies
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_landing_pages' 
        AND policyname = 'Users can view their own project landing pages'
    ) THEN
        CREATE POLICY "Users can view their own project landing pages" ON public.project_landing_pages
          FOR SELECT USING (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_landing_pages' 
        AND policyname = 'Users can insert their own project landing pages'
    ) THEN
        CREATE POLICY "Users can insert their own project landing pages" ON public.project_landing_pages
          FOR INSERT WITH CHECK (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_landing_pages' 
        AND policyname = 'Users can update their own project landing pages'
    ) THEN
        CREATE POLICY "Users can update their own project landing pages" ON public.project_landing_pages
          FOR UPDATE USING (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_landing_pages' 
        AND policyname = 'Users can delete their own project landing pages'
    ) THEN
        CREATE POLICY "Users can delete their own project landing pages" ON public.project_landing_pages
          FOR DELETE USING (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    -- Competitors Policies
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_competitors' 
        AND policyname = 'Users can view their own project competitors'
    ) THEN
        CREATE POLICY "Users can view their own project competitors" ON public.project_competitors
          FOR SELECT USING (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_competitors' 
        AND policyname = 'Users can insert their own project competitors'
    ) THEN
        CREATE POLICY "Users can insert their own project competitors" ON public.project_competitors
          FOR INSERT WITH CHECK (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'project_competitors' 
        AND policyname = 'Users can delete their own project competitors'
    ) THEN
        CREATE POLICY "Users can delete their own project competitors" ON public.project_competitors
          FOR DELETE USING (
            EXISTS (
              SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
            )
          );
    END IF;
END
$$;
