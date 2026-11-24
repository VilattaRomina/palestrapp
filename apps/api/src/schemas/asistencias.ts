import { z } from 'zod';

export const registrarAsistenciaSchema = z.object({
  alumnoId: z.uuid(),
  fecha: z.iso.date(),
});

export type RegistrarAsistenciaRequest = z.infer<typeof registrarAsistenciaSchema>;
