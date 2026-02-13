-- Add budget column to projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget DECIMAL(10, 2) DEFAULT 0.00;

-- Create project_landing_pages table
CREATE TABLE IF NOT EXISTS project_landing_pages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for project_landing_pages
ALTER TABLE project_landing_pages ENABLE ROW LEVEL SECURITY;

-- Policy: Owners can view/edit their own landing pages
-- Note: We use the existing relationship to projects to check ownership
CREATE POLICY "Users can view their own project landing pages" ON project_landing_pages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own project landing pages" ON project_landing_pages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own project landing pages" ON project_landing_pages
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own project landing pages" ON project_landing_pages
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_landing_pages.project_id AND projects.owner_id = auth.uid()
    )
  );
