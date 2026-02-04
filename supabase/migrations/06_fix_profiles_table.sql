
-- Drop the incorrect profiles table if it exists (and cascade to remove policies)
drop table if exists public.profiles cascade;

-- Recreate profiles table correctly
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  role text check (role in ('publisher', 'client', 'writer', 'admin')),
  email text,
  
  -- Publisher specific fields
  website text,
  niche text,
  country text,
  language text,
  price_per_link numeric,
  
  -- Client specific fields
  company text,
  
  -- Writer specific fields
  specialties text,
  experience integer
);

-- Enable RLS
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can insert their own profile." on public.profiles
  for insert with check ((select auth.uid()) = id);

create policy "Users can update own profile." on public.profiles
  for update using ((select auth.uid()) = id);

-- Re-apply the trigger for new users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id, 
    full_name, 
    username, 
    role, 
    email,
    website,
    niche,
    country,
    language,
    price_per_link,
    company,
    specialties,
    experience
  )
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'username',
    coalesce(new.raw_user_meta_data->>'role', 'client'),
    new.email,
    new.raw_user_meta_data->>'website',
    new.raw_user_meta_data->>'niche',
    new.raw_user_meta_data->>'country',
    new.raw_user_meta_data->>'language',
    (new.raw_user_meta_data->>'pricePerLink')::numeric,
    new.raw_user_meta_data->>'company',
    new.raw_user_meta_data->>'specialties',
    (new.raw_user_meta_data->>'experience')::integer
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger might already exist, but let's ensure it's set
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
