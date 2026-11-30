import { esFechaDelPeriodo, periodoActual } from '@pale/shared';
import { z } from 'zod';

export const registrarAsistenciaFormSchema = z.object({
  fecha: z
    .iso.date('Ingresá una fecha válida')
    .refine(
      (fecha) => esFechaDelPeriodo(fecha, periodoActual()),
      'La fecha debe corresponder al mes actual',
    ),
});

export type RegistrarAsistenciaForm = z.infer<typeof registrarAsistenciaFormSchema>;
