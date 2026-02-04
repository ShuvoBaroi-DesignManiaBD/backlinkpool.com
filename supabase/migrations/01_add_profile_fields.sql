
-- Add missing columns to the profiles table
alter table public.profiles 
add column if not exists website text,
add column if not exists niche text,
add column if not exists country text,
add column if not exists language text,
add column if not exists price_per_link numeric,
add column if not exists company text,
add column if not exists specialties text,
add column if not exists experience integer;

-- Update the handle_new_user function to populate these columns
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
