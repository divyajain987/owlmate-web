import { type SupabaseClient, createClient } from '@supabase/supabase-js';
import { publicConfig } from './config';

let client: SupabaseClient | null | undefined;

/** Browser Supabase client, used only for sign-in. Null when not configured. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const { supabaseUrl, supabaseAnonKey } = publicConfig();
  client = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
  return client;
}
