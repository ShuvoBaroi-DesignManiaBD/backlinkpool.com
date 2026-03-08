ALTER TABLE project_competitors ALTER COLUMN avg_position TYPE FLOAT USING avg_position::double precision;
