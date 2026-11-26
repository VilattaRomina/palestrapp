import { z } from 'zod';

export const crearAlumnoSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  email: z.email('Ingresá un email válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(200),
  plan: z.string().trim().min(1, 'El plan es obligatorio').max(120),
  clasesPorPeriodo: z
    .number({ message: 'Ingresá la cantidad de clases' })
    .int('Debe ser un número entero')
    .positive('Debe ser mayor a 0'),
  fechaAlta: z.iso.date('Ingresá una fecha válida'),
});

export type CrearAlumnoForm = z.infer<typeof crearAlumnoSchema>;

export const actualizarAlumnoSchema = z.object({
  plan: z.string().trim().min(1, 'El plan es obligatorio').max(120),
  clasesPorPeriodo: z
    .number({ message: 'Ingresá la cantidad de clases' })
    .int('Debe ser un número entero')
    .positive('Debe ser mayor a 0'),
  fechaAlta: z.iso.date('Ingresá una fecha válida'),
});

export type ActualizarAlumnoForm = z.infer<typeof actualizarAlumnoSchema>;
