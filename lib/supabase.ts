import { type SupabaseClient, createClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;

/** Browser Supabase client, used only for sign-in. Null when not configured. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && anonKey ? createClient(url, anonKey) : null;
  return client;
}
