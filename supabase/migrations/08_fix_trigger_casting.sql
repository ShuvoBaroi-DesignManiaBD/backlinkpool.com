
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
    (nullif(new.raw_user_meta_data->>'pricePerLink', ''))::numeric,
    new.raw_user_meta_data->>'company',
    new.raw_user_meta_data->>'specialties',
    (nullif(new.raw_user_meta_data->>'experience', ''))::integer
  );
  return new;
end;
$$ language plpgsql security definer;
