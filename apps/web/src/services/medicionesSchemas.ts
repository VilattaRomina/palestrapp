import { MANOS_MEDICION } from '@pale/shared';
import { z } from 'zod';

const medicionCamposSchema = z.object({
  fecha: z.iso.date('Ingresá una fecha válida'),
  tipo: z.string().trim().min(1, 'Elegí un tipo de medición').max(60),
  valorNumerico: z.number().finite().optional(),
  valorGrado: z.string().trim().min(1).max(10).optional(),
  valorTexto: z.string().trim().min(1).max(500).optional(),
  mano: z.enum(MANOS_MEDICION).optional(),
  bordeMm: z.number().int().min(1).max(100).optional(),
  pesoCorporalKg: z.number().min(20).max(300).optional(),
  nota: z.string().trim().min(1).max(500).optional(),
});

export const crearMedicionSchema = medicionCamposSchema.extend({
  alumnoId: z.uuid('Alumno inválido'),
});

export type CrearMedicionForm = z.infer<typeof crearMedicionSchema>;

export const actualizarMedicionSchema = medicionCamposSchema;

export type ActualizarMedicionForm = z.infer<typeof actualizarMedicionSchema>;
