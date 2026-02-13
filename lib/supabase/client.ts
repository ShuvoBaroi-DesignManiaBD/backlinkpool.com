import { createBrowserClient } from "@supabase/ssr";

export const createClient = () =>
  createBrowserClient(
    typeof window !== "undefined"
      ? `${window.location.origin}/supabase-proxy`
      : process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
