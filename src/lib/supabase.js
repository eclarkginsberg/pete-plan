import { createClient } from '@supabase/supabase-js'

// These will be set when you connect Supabase in Lovable.
// Lovable auto-populates these env vars when you click "Connect Supabase".
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
