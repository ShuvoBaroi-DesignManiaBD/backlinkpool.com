
-- Ensure full_name and username columns exist
alter table public.profiles 
add column if not exists full_name text,
add column if not exists username text;

-- Reload schema cache (this is usually automatic but good to know)
-- NOTIFY pgrst, 'reload config';
