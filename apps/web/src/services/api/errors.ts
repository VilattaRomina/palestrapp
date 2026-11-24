import { z } from 'zod';

const detailsSchema = z.array(
  z.object({
    path: z.string(),
    message: z.string(),
  }),
);

const errorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: detailsSchema.optional(),
  }),
});

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }

  static fromResponse(status: number, raw: unknown): ApiRequestError {
    const parsed = errorSchema.safeParse(raw);

    if (!parsed.success) {
      return new ApiRequestError(status, 'UNKNOWN_ERROR', 'Error inesperado de la API');
    }

    const { code, message, details } = parsed.data.error;

    return new ApiRequestError(status, code, message, details);
  }
}
