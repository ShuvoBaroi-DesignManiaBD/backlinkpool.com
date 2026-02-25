create table if not exists domains (
  id uuid default gen_random_uuid() primary key,
  domain text not null,
  category_code bigint not null,
  organic_etv numeric,
  spam_score int,
  rank int,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(domain, category_code)
);

-- Enable RLS
alter table domains enable row level security;

-- Policy to allow anyone (anon + authenticated) to read
create policy "Allow public read access" on domains for select using (true);

-- Policy to allow anyone (anon + authenticated) to insert/update
-- Note: In a strict production environment, you should only allow the service_role to write.
-- However, since we are falling back to the ANON key for caching in the API route, we need this.
create policy "Allow public insert/update access" on domains for all using (true) with check (true);
