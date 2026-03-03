-- 1. Enable Admins to Update Orders (RLS)
-- This is required for the admin dashboard to save changes
drop policy if exists "Admins can update any order" on public.orders;

create policy "Admins can update any order"
on public.orders
for update
using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
)
with check (
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- 2. Migrate existing data (User ID -> Publisher ID)
-- Before changing the constraint, we try to map old User IDs to new Publisher IDs
update public.orders
set publisher_id = (
  select id from public.publishers 
  where profile_id = orders.publisher_id 
  limit 1
)
where publisher_id is not null 
  and not exists (
    select 1 from public.publishers 
    where id = orders.publisher_id
  );

-- 3. Update FK Constraint to point to 'publishers' table instead of 'auth.users'
do $$
begin
  -- Drop old constraint if exists (referencing auth.users)
  if exists (
    select 1
    from information_schema.table_constraints
    where constraint_name = 'orders_publisher_id_fkey'
    and table_name = 'orders'
  ) then
    alter table public.orders drop constraint orders_publisher_id_fkey;
  end if;
end $$;

-- Add new constraint referencing public.publishers(id)
alter table public.orders
add constraint orders_publisher_id_fkey
foreign key (publisher_id)
references public.publishers(id)
on delete set null;

-- 4. Update RLS policies for Publishers to view/update their orders via the new relationship
drop policy if exists "Publishers can view orders for their websites" on public.orders;

create policy "Publishers can view assigned orders"
on public.orders
for select
using (
  exists (
    select 1 from public.websites w 
    where w.id = orders.website_id 
    and w.owner_id = auth.uid()
  )
  or exists (
    select 1 from public.publishers p 
    where p.id = orders.publisher_id 
    and p.profile_id = auth.uid()
  )
);

drop policy if exists "Participants (Client/Publisher) can update orders" on public.orders;

create policy "Participants (Client/Publisher) can update orders"
on public.orders
for update
using (
  auth.uid() = client_id
  or exists (
    select 1 from public.websites w 
    where w.id = orders.website_id 
    and w.owner_id = auth.uid()
  )
  or exists (
    select 1 from public.publishers p 
    where p.id = orders.publisher_id 
    and p.profile_id = auth.uid()
  )
);
