import { esFechaDelPeriodo, periodoActual } from '@pale/shared';
import { z } from 'zod';

export const registrarAsistenciaSchema = z.object({
  alumnoId: z.uuid(),
  fecha: z
    .iso.date()
    .refine(
      (fecha) => esFechaDelPeriodo(fecha, periodoActual()),
      'La fecha debe corresponder al mes actual',
    ),
});

export type RegistrarAsistenciaRequest = z.infer<typeof registrarAsistenciaSchema>;

export const asistenciasQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type AsistenciasQuery = z.infer<typeof asistenciasQuerySchema>;
