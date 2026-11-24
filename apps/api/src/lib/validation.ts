import type { Context } from 'hono';
import type { ZodType } from 'zod';
import { ApiError, type ErrorDetail } from './errors';

export async function parseJson<T>(c: Context, schema: ZodType<T>): Promise<T> {
  let raw: unknown;

  try {
    raw = await c.req.json();
  } catch {
    throw new ApiError(400, 'VALIDATION_ERROR', 'El cuerpo debe ser JSON válido');
  }

  const result = schema.safeParse(raw);

  if (!result.success) {
    const details: ErrorDetail[] = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));

    throw new ApiError(400, 'VALIDATION_ERROR', 'Datos inválidos', details);
  }

  return result.data;
}
