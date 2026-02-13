-- Consolidated migration for Landing Pages and Competitors features

-- 1. Add budget to projects if missing
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS budget DECIMAL(10, 2) DEFAULT 0.00;

-- 2. Create project_landing_pages table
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

-- 3. Enable RLS
ALTER TABLE public.project_landing_pages ENABLE ROW LEVEL SECURITY;

-- 4. Policies for Landing Pages
DROP POLICY IF EXISTS "Users can view their own project landing pages" ON public.project_landing_pages;
CREATE POLICY "Users can view their own project landing pages" ON public.project_landing_pages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own project landing pages" ON public.project_landing_pages;
CREATE POLICY "Users can insert their own project landing pages" ON public.project_landing_pages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update their own project landing pages" ON public.project_landing_pages;
CREATE POLICY "Users can update their own project landing pages" ON public.project_landing_pages
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own project landing pages" ON public.project_landing_pages;
CREATE POLICY "Users can delete their own project landing pages" ON public.project_landing_pages
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

-- 5. Create project_competitors table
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

-- 6. Enable RLS for Competitors
ALTER TABLE public.project_competitors ENABLE ROW LEVEL SECURITY;

-- 7. Policies for Competitors
DROP POLICY IF EXISTS "Users can view their own project competitors" ON public.project_competitors;
CREATE POLICY "Users can view their own project competitors" ON public.project_competitors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own project competitors" ON public.project_competitors;
CREATE POLICY "Users can insert their own project competitors" ON public.project_competitors
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own project competitors" ON public.project_competitors;
CREATE POLICY "Users can delete their own project competitors" ON public.project_competitors
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );
