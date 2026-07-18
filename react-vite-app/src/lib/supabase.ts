import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Use placeholder values if env vars are missing (for UI testing without real database)
const url = supabaseUrl || 'https://placeholder.supabase.co';
const key = supabaseAnonKey || 'placeholder_key_for_testing';

// Log a warning if credentials are missing
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '%c⚠️ Supabase credentials not configured',
    'color: orange; font-weight: bold;',
    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local for full functionality. UI will render but data fetching will fail.'
  );
}

const supabase = createClient(url, key);

export default supabase;
