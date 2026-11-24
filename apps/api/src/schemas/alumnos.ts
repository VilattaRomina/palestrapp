import { z } from 'zod';

export const crearAlumnoSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  email: z.email(),
  password: z.string().min(8).max(200),
  plan: z.string().trim().min(1).max(120),
  clasesPorPeriodo: z.number().int().positive(),
  fechaAlta: z.iso.date(),
});

export type CrearAlumnoRequest = z.infer<typeof crearAlumnoSchema>;
