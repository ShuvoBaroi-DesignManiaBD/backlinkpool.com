-- Add budget column to project_landing_pages
ALTER TABLE project_landing_pages ADD COLUMN IF NOT EXISTS budget DECIMAL(10, 2) DEFAULT 0.00;

-- Create project_competitors table
CREATE TABLE IF NOT EXISTS project_competitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  domain_authority INTEGER,
  backlinks_count INTEGER,
  spam_score INTEGER,
  avg_traffic INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for project_competitors
ALTER TABLE project_competitors ENABLE ROW LEVEL SECURITY;

-- Policy: Owners can view their own project competitors
CREATE POLICY "Users can view their own project competitors" ON project_competitors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );

-- Policy: Owners can insert their own project competitors
CREATE POLICY "Users can insert their own project competitors" ON project_competitors
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );

-- Policy: Owners can delete their own project competitors
CREATE POLICY "Users can delete their own project competitors" ON project_competitors
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
  );
