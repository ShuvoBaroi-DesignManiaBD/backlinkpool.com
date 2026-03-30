-- Add publisher_type to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS publisher_type text;

-- Add missing columns to publishers table
ALTER TABLE public.publishers
ADD COLUMN IF NOT EXISTS publisher_type text,
ADD COLUMN IF NOT EXISTS website_url text,
ADD COLUMN IF NOT EXISTS niche text,
ADD COLUMN IF NOT EXISTS country text,
ADD COLUMN IF NOT EXISTS language text,
ADD COLUMN IF NOT EXISTS price_per_post numeric;

-- Update handle_new_user trigger to insert into publishers table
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
    experience,
    publisher_type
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
    (nullif(new.raw_user_meta_data->>'pricePerLink', ''))::numeric,
    new.raw_user_meta_data->>'company',
    new.raw_user_meta_data->>'specialties',
    (nullif(new.raw_user_meta_data->>'experience', ''))::integer,
    new.raw_user_meta_data->>'publisherType'
  );

  -- If the user is a publisher, insert into the publishers table
  if coalesce(new.raw_user_meta_data->>'role', 'client') = 'publisher' then
    insert into public.publishers (
      profile_id,
      seller_name,
      publisher_type,
      website_url,
      niche,
      country,
      language,
      price_per_post
    ) values (
      new.id,
      coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'username', 'Publisher'),
      new.raw_user_meta_data->>'publisherType',
      new.raw_user_meta_data->>'website',
      new.raw_user_meta_data->>'niche',
      new.raw_user_meta_data->>'country',
      new.raw_user_meta_data->>'language',
      (nullif(new.raw_user_meta_data->>'pricePerLink', ''))::numeric
    );
  end if;

  return new;
end;
$$ language plpgsql security definer;
