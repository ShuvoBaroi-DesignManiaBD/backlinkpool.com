-- Create cart table
create table if not exists public.carts (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  primary key (id),
  unique (user_id)
);

-- Create cart_items table
create table if not exists public.cart_items (
  id uuid not null default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  landing_page_id uuid references public.project_landing_pages(id) on delete set null,
  domain text not null,
  product_type text not null, -- 'article-posting', 'link-insertion'
  price numeric not null,
  is_pro boolean default false,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  primary key (id)
);

-- Enable RLS
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;

-- Policies for carts
create policy "Users can view their own cart"
  on public.carts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own cart"
  on public.carts for insert
  with check (auth.uid() = user_id);

-- Policies for cart_items
create policy "Users can view their own cart items"
  on public.cart_items for select
  using (
    exists (
      select 1 from public.carts
      where carts.id = cart_items.cart_id
      and carts.user_id = auth.uid()
    )
  );

create policy "Users can insert into their own cart"
  on public.cart_items for insert
  with check (
    exists (
      select 1 from public.carts
      where carts.id = cart_items.cart_id
      and carts.user_id = auth.uid()
    )
  );

create policy "Users can update their own cart items"
  on public.cart_items for update
  using (
    exists (
      select 1 from public.carts
      where carts.id = cart_items.cart_id
      and carts.user_id = auth.uid()
    )
  );

create policy "Users can delete their own cart items"
  on public.cart_items for delete
  using (
    exists (
      select 1 from public.carts
      where carts.id = cart_items.cart_id
      and carts.user_id = auth.uid()
    )
  );
