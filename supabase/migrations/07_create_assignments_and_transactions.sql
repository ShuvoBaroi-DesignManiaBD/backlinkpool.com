
-- Assignments Table (for Writers)
create table if not exists public.assignments (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  writer_id uuid references auth.users(id) on delete cascade not null,
  topic text,
  status text check (status in ('Assigned', 'In Progress', 'Submitted', 'Completed')) default 'Assigned',
  deadline timestamp with time zone,
  payment_amount numeric,
  created_at timestamp with time zone default now()
);

-- Transactions Table (for Wallet)
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  description text,
  amount numeric not null,
  type text check (type in ('credit', 'debit')),
  status text check (status in ('Completed', 'Pending', 'Failed')) default 'Completed',
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.assignments enable row level security;
alter table public.transactions enable row level security;

-- Policies for Assignments
create policy "Writers can view their own assignments" 
  on public.assignments for select using (auth.uid() = writer_id);

create policy "Admins can view all assignments" 
  on public.assignments for select using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );

-- Policies for Transactions
create policy "Users can view their own transactions" 
  on public.transactions for select using (auth.uid() = user_id);

create policy "Users can insert their own transactions" 
  on public.transactions for insert with check (auth.uid() = user_id); -- e.g. adding funds

create policy "Admins can view all transactions" 
  on public.transactions for select using (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  );
