
-- Create guest_posts table
create table if not exists public.guest_posts (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade,
  prompt text,
  article_title text,
  keywords text,
  content text,
  ai_generated boolean default false,
  writer_id uuid references auth.users(id),
  price numeric,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.guest_posts enable row level security;

-- Policies
create policy "Users can view their own guest posts via orders"
  on public.guest_posts for select using (
    exists (
      select 1 from public.orders o
      where o.id = guest_posts.order_id
      and o.client_id = auth.uid()
    )
  );

create policy "Users can insert their own guest posts via orders"
  on public.guest_posts for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = guest_posts.order_id
      and o.client_id = auth.uid()
    )
  );
