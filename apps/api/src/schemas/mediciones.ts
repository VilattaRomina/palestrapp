import { MANOS_MEDICION } from '@pale/shared';
import { z } from 'zod';

export const MEDICION_FECHA_MIN = '2000-01-01';

function fechaHoyIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const fechaSchema = z.iso.date('Ingresá una fecha válida').refine(
  (fecha) => fecha >= MEDICION_FECHA_MIN && fecha <= fechaHoyIso(),
  'La fecha debe ser entre el 2000-01-01 y hoy',
);

const medicionCamposSchema = z.object({
  fecha: fechaSchema,
  tipo: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z][a-z0-9_]*$/, 'Tipo de medición inválido'),
  valorNumerico: z.number().finite().optional(),
  valorGrado: z.string().trim().min(1).max(10).optional(),
  valorTexto: z.string().trim().min(1).max(500).optional(),
  mano: z.enum(MANOS_MEDICION).optional(),
  bordeMm: z.number().int().min(1).max(100).optional(),
  pesoCorporalKg: z.number().min(20).max(300).optional(),
  nota: z.string().trim().min(1).max(500).optional(),
});

export const crearMedicionSchema = medicionCamposSchema.extend({
  alumnoId: z.uuid(),
});

export type CrearMedicionRequest = z.infer<typeof crearMedicionSchema>;

export const actualizarMedicionSchema = medicionCamposSchema;

export type ActualizarMedicionRequest = z.infer<typeof actualizarMedicionSchema>;

export type MedicionCamposRequest = z.infer<typeof medicionCamposSchema>;

export const medicionesQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type MedicionesQuery = z.infer<typeof medicionesQuerySchema>;
