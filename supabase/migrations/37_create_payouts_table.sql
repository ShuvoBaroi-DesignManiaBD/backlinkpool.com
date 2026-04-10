CREATE TABLE public.payouts (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) not null,
  amount numeric not null,
  status text check (status in ('pending', 'processing', 'completed', 'failed')) default 'pending',
  stripe_transfer_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS stripe_account_id text;

ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own payouts" ON public.payouts FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own payouts" ON public.payouts FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Users can update own payouts" ON public.payouts FOR UPDATE USING (auth.uid() = profile_id);
