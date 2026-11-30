import type { Database } from '@pale/shared';
import type { Context } from 'hono';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ApiError } from './errors';
import type { ApiBindings, Env } from '../types';

export type AdminClient = SupabaseClient<Database>;
export type UserClient = SupabaseClient<Database>;

export function createAdminClient(env: Env): AdminClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function createUserClient(env: Env, accessToken: string): UserClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

export function getUserClient(c: Context<ApiBindings>): UserClient {
  const client = c.get('user');

  if (!client) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo inicializar el cliente de datos');
  }

  return client;
}
