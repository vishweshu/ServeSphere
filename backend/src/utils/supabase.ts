import { createClient, PostgrestError } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

/** Unwrap a Supabase data response and throw any database error immediately. */
export function unwrap<T>(result: { data: T; error: PostgrestError | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/** Unwrap a Supabase count response and throw any database error immediately. */
export function unwrapCount(result: { count: number | null; error: PostgrestError | null }): number {
  if (result.error) throw new Error(result.error.message);
  return result.count || 0;
}

export default supabase;
