
-- Websites Table (for Publishers)
create table if not exists public.websites (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  name text not null,
  niche text,
  country text,
  language text,
  domain_authority integer,
  spam_score integer,
  price_per_link numeric,
  orders_completed integer default 0,
  status text check (status in ('Active', 'Pending', 'Inactive')) default 'Active',
  description text,
  created_at timestamp with time zone default now()
);

-- Projects Table (for Clients)
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  domain text not null,
  description text,
  status text check (status in ('Active', 'Paused', 'Completed')) default 'Active',
  domain_authority integer,
  spam_score integer,
  backlinks_count integer default 0,
  created_at timestamp with time zone default now()
);

-- Orders Table (Transactions between Clients and Publishers)
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references auth.users(id) on delete cascade not null,
  publisher_id uuid references auth.users(id), -- Optional, useful for direct queries
  website_id uuid references public.websites(id),
  project_id uuid references public.projects(id),
  status text check (status in ('Processing', 'Waiting for Review', 'Ready to publish', 'Published', 'Rejected')) default 'Processing',
  price numeric not null,
  target_url text,
  anchor_text text,
  publisher_url text, -- The resulting backlink URL
  content_status text,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table public.websites enable row level security;
alter table public.projects enable row level security;
alter table public.orders enable row level security;

-- Policies for Websites
create policy "Websites are viewable by everyone" 
  on public.websites for select using (true);

create policy "Publishers can insert their own websites" 
  on public.websites for insert with check (auth.uid() = owner_id);

create policy "Publishers can update their own websites" 
  on public.websites for update using (auth.uid() = owner_id);

create policy "Publishers can delete their own websites" 
  on public.websites for delete using (auth.uid() = owner_id);

-- Policies for Projects
create policy "Clients can view their own projects" 
  on public.projects for select using (auth.uid() = owner_id);

create policy "Admins can view all projects" 
  on public.projects for select using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Clients can insert their own projects" 
  on public.projects for insert with check (auth.uid() = owner_id);

create policy "Clients can update their own projects" 
  on public.projects for update using (auth.uid() = owner_id);

create policy "Clients can delete their own projects" 
  on public.projects for delete using (auth.uid() = owner_id);

-- Policies for Orders
create policy "Clients can view their own orders" 
  on public.orders for select using (auth.uid() = client_id);

create policy "Publishers can view orders for their websites" 
  on public.orders for select using (
    exists (select 1 from public.websites w where w.id = orders.website_id and w.owner_id = auth.uid())
    or auth.uid() = publisher_id
  );

create policy "Admins can view all orders" 
  on public.orders for select using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

create policy "Clients can create orders" 
  on public.orders for insert with check (auth.uid() = client_id);

create policy "Participants (Client/Publisher) can update orders" 
  on public.orders for update using (
    auth.uid() = client_id 
    or exists (select 1 from public.websites w where w.id = orders.website_id and w.owner_id = auth.uid())
    or auth.uid() = publisher_id
  );
