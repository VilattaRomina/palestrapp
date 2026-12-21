import { z } from 'zod';

export const registrarMiAsistenciaSchema = z.strictObject({
  rutinaId: z.uuid('La rutina no es válida').optional(),
});

export const anularAsistenciaSchema = z.strictObject({
  motivo: z
    .string()
    .trim()
    .min(1, 'El motivo no puede estar vacío')
    .max(500, 'El motivo no puede superar los 500 caracteres')
    .optional(),
});
