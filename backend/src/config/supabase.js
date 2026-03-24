import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const defaultOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
};

export const supabaseAuthClient = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  defaultOptions
);

export const supabaseDbClient = createClient(
  env.supabaseUrl,
  env.supabaseServiceRoleKey,
  defaultOptions
);
