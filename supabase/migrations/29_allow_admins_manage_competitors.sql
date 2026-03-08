-- Drop old restricted policies
DROP POLICY IF EXISTS "Users can view their own project competitors" ON project_competitors;
DROP POLICY IF EXISTS "Users can insert their own project competitors" ON project_competitors;
DROP POLICY IF EXISTS "Users can delete their own project competitors" ON project_competitors;

-- Create new inclusive policies
CREATE POLICY "Users and admins can view project competitors" ON project_competitors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users and admins can insert project competitors" ON project_competitors
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users and admins can delete project competitors" ON project_competitors
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM projects WHERE projects.id = project_competitors.project_id AND projects.owner_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );
