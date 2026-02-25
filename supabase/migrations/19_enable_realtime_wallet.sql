-- Enable Realtime for wallet tables
-- This is required for the client to receive updates when balance changes or transactions occur via webhook

-- Check if table is already in publication before adding to avoid errors (Postgres doesn't support IF NOT EXISTS for publication tables directly easily, but adding it is idempotent if we just run it)
-- Actually, simple way is just try add it.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
    AND schemaname = 'public'
    AND tablename = 'profiles'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
    AND schemaname = 'public'
    AND tablename = 'transactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
  END IF;
END;
$$;
