/*
 * Supabase connection config.
 *
 * Leave both values empty to keep the app running exactly as it does today:
 * no login screen, data saved only in this browser (localStorage).
 *
 * Once you've created a free Supabase project and run supabase/schema.sql
 * there (see SUPABASE_SETUP.md for the exact steps), paste the project's
 * URL and "anon public" key below. The anon key is meant to be public —
 * it's safe to commit and ship in the frontend, access is enforced by the
 * database's Row Level Security policies, not by hiding this key.
 *
 * NEVER put the "service_role" key here or anywhere in frontend code —
 * that key bypasses Row Level Security entirely.
 */
const SUPABASE_CONFIG = {
  url: '',
  anonKey: ''
};

function isSupabaseConfigured(){
  return !!(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey);
}
