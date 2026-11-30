import { z } from 'zod';

const periodoSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

const pagoFieldsSchema = z.object({
  periodo: periodoSchema,
  monto: z.number().min(0),
  fecha: z.iso.date(),
  estado: z.enum(['pagado', 'pendiente']),
});

export const registrarPagoSchema = pagoFieldsSchema.extend({
  alumnoId: z.uuid(),
  estado: z.enum(['pagado', 'pendiente']).default('pendiente'),
});

export type RegistrarPagoRequest = z.infer<typeof registrarPagoSchema>;

export const actualizarPagoSchema = pagoFieldsSchema;

export type ActualizarPagoRequest = z.infer<typeof actualizarPagoSchema>;

export const pagosQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type PagosQuery = z.infer<typeof pagosQuerySchema>;
