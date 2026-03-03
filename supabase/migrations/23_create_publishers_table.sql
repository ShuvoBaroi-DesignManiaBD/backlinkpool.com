
create table if not exists public.publishers (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  profile_id uuid references public.profiles(id) on delete set null,
  
  seller_name text not null,
  profile_url text,
  package_features jsonb default '[]'::jsonb,
  pricing_tiers jsonb default '[]'::jsonb,
  star_rating numeric default 0,
  total_reviews integer default 0
);

-- Enable RLS
alter table public.publishers enable row level security;

-- Policies
create policy "Publishers are viewable by everyone." on public.publishers
  for select using (true);

create policy "Users can insert publishers." on public.publishers
  for insert with check (auth.role() = 'authenticated');

create policy "Users can update their own linked publisher profile." on public.publishers
  for update using (auth.uid() = profile_id);

create policy "Admins can do everything on publishers." on public.publishers
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );
