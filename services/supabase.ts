import { createClient } from '@supabase/supabase-js';

// NOTE: In a real environment, these would be process.env.VITE_SUPABASE_URL etc.
// For this demo, we check if they exist, otherwise we will run in a "Demo Mode" 
// where Supabase calls fail gracefully or mock data is used.

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = !!supabase;