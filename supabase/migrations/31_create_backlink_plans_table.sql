
create table if not exists public.backlink_plans (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade not null,
  domain text not null,
  budget numeric not null,
  months integer not null,
  cost_per_link numeric default 60,
  plan_data jsonb not null,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table public.backlink_plans enable row level security;

-- Policies
create policy "Users can view their own plans" 
  on public.backlink_plans for select using (auth.uid() = user_id);

create policy "Users can insert their own plans" 
  on public.backlink_plans for insert with check (auth.uid() = user_id);

create policy "Users can delete their own plans" 
  on public.backlink_plans for delete using (auth.uid() = user_id);
