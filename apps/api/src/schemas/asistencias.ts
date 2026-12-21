import { z } from 'zod';

export const registrarMiAsistenciaSchema = z.strictObject({
  rutinaId: z.uuid().optional(),
});

export type RegistrarMiAsistenciaRequest = z.infer<typeof registrarMiAsistenciaSchema>;

export const anularAsistenciaSchema = z.strictObject({
  motivo: z
    .string()
    .trim()
    .min(1, 'El motivo no puede estar vacío')
    .max(500, 'El motivo no puede superar los 500 caracteres')
    .optional(),
});

export type AnularAsistenciaRequest = z.infer<typeof anularAsistenciaSchema>;

export const asistenciasQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type AsistenciasQuery = z.infer<typeof asistenciasQuerySchema>;
