import { createClient } from '@supabase/supabase-js';
import type { Database } from '@pale/shared';
import { env } from '@/lib/env';

export const supabase = createClient<Database>(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
);
