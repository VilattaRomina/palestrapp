import { z } from 'zod';

export const registrarAsistenciaFormSchema = z.object({
  fecha: z.iso.date('Ingresá una fecha válida'),
});

export type RegistrarAsistenciaForm = z.infer<typeof registrarAsistenciaFormSchema>;
