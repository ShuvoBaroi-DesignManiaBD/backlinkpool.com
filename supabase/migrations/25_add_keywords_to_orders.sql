-- Add keywords column to orders table
alter table public.orders 
add column if not exists keywords text;
