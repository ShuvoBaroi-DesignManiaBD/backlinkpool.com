-- Add subscription fields to profiles table
alter table public.profiles
add column if not exists subscription_plan text check (subscription_plan in ('starter', 'professional', 'enterprise')) default 'starter',
add column if not exists subscription_status text check (subscription_status in ('active', 'inactive', 'cancelled', 'past_due')) default 'active';

-- Update existing profiles to have default values if null
update public.profiles set subscription_plan = 'starter' where subscription_plan is null;
update public.profiles set subscription_status = 'active' where subscription_status is null;

-- Add index for faster queries
create index if not exists idx_profiles_subscription_plan on public.profiles(subscription_plan);
