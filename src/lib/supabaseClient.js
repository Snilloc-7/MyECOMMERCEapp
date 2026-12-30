import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isSecretKey = Boolean(supabaseAnonKey && /^sb_secret_/i.test(supabaseAnonKey));

if (isSecretKey && import.meta.env.DEV) {
  console.error(
    'SECURITY ERROR: A Supabase secret key (sb_secret_*) was placed in VITE_SUPABASE_ANON_KEY. Use the publishable/anon key instead.',
  );
}

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !isSecretKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your-supabase-anon-key') &&
    !supabaseAnonKey.includes('your-supabase-publishable-or-anon-key'),
);

/**
 * Public Supabase client using the anon key only.
 * Row Level Security (RLS) enforces all data access rules on the database.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
    );
  }
  return supabase;
}
