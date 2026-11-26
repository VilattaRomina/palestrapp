import { z } from 'zod';

const periodoSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Usá el formato AAAA-MM');

const pagoFieldsSchema = z.object({
  periodo: periodoSchema,
  monto: z
    .number({ message: 'Ingresá el monto' })
    .min(0, 'El monto no puede ser negativo'),
  fecha: z.iso.date('Ingresá una fecha válida'),
  estado: z.enum(['pagado', 'pendiente'], { message: 'Elegí un estado válido' }),
});

export const registrarPagoSchema = pagoFieldsSchema.extend({
  alumnoId: z.uuid('Alumno inválido'),
});

export type RegistrarPagoForm = z.infer<typeof registrarPagoSchema>;

export const actualizarPagoSchema = pagoFieldsSchema;

export type ActualizarPagoForm = z.infer<typeof actualizarPagoSchema>;
