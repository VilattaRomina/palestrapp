import { z } from 'zod';
import { passwordSchema } from './comun';

export const crearProfeSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  email: z.email(),
  password: passwordSchema,
});

export type CrearProfeRequest = z.infer<typeof crearProfeSchema>;
