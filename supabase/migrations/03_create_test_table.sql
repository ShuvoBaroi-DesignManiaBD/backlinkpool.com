
create table if not exists public.test (
  id bigint primary key generated always as identity,
  created_at timestamp with time zone default now(),
  name text
);

-- Enable RLS just in case, though for a test table it might not be strictly necessary
alter table public.test enable row level security;

create policy "Enable read access for all users" on public.test
  for select using (true);

create policy "Enable insert for authenticated users only" on public.test
  for insert with check (auth.role() = 'authenticated');
