import type { ZodType } from 'zod';
import { env } from '@/lib/env';
import { supabase } from '../supabase';
import { ApiRequestError } from './errors';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: Method;
  body?: unknown;
}

async function request(path: string, options: RequestOptions): Promise<Response> {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    throw new ApiRequestError(401, 'UNAUTHENTICATED', 'Sesión no iniciada');
  }

  const baseUrl = env.VITE_API_URL.replace(/\/$/, '');

  try {
    return await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.session.access_token}`,
      },
      body: options.body === undefined ? null : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiRequestError(0, 'NETWORK_ERROR', 'No se pudo conectar con la API');
  }
}

async function ensureOk(response: Response): Promise<void> {
  if (response.ok) {
    return;
  }

  const raw: unknown = await response.json().catch(() => null);
  throw ApiRequestError.fromResponse(response.status, raw);
}

export async function apiRequest<T>(
  path: string,
  schema: ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  const response = await request(path, options);
  await ensureOk(response);

  const raw: unknown = await response.json().catch(() => null);
  const result = schema.safeParse(raw);

  if (!result.success) {
    throw new ApiRequestError(500, 'RESPONSE_INVALID', 'La API devolvió datos inválidos');
  }

  return result.data;
}

export async function apiRequestVoid(path: string, options: RequestOptions = {}): Promise<void> {
  const response = await request(path, options);
  await ensureOk(response);
}
