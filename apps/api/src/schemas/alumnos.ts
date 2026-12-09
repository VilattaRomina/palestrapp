import { z } from 'zod';

export const crearAlumnoSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  apellido: z.string().trim().min(1).max(120),
  email: z.email(),
  plan: z.string().trim().min(1).max(120),
  clasesPorPeriodo: z.number().int().positive(),
  fechaAlta: z.iso.date(),
});

export type CrearAlumnoRequest = z.infer<typeof crearAlumnoSchema>;

export const actualizarAlumnoSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  apellido: z.string().trim().min(1).max(120),
  plan: z.string().trim().min(1).max(120),
  clasesPorPeriodo: z.number().int().positive(),
  fechaAlta: z.iso.date(),
});

export type ActualizarAlumnoRequest = z.infer<typeof actualizarAlumnoSchema>;

export const estadoAlumnoQuerySchema = z.object({
  usuarioId: z.uuid(),
});

export type EstadoAlumnoQuery = z.infer<typeof estadoAlumnoQuerySchema>;
