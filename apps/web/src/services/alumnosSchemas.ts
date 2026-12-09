import { z } from 'zod';

export const crearAlumnoSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  apellido: z.string().trim().min(1, 'El apellido es obligatorio').max(120),
  email: z.email('Ingresá un email válido'),
  plan: z.string().trim().min(1, 'El plan es obligatorio').max(120),
  clasesPorPeriodo: z
    .number({ message: 'Ingresá la cantidad de clases' })
    .int('Debe ser un número entero')
    .positive('Debe ser mayor a 0'),
  fechaAlta: z.iso.date('Ingresá una fecha válida'),
});

export type CrearAlumnoForm = z.infer<typeof crearAlumnoSchema>;

export const actualizarAlumnoSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  apellido: z.string().trim().min(1, 'El apellido es obligatorio').max(120),
  plan: z.string().trim().min(1, 'El plan es obligatorio').max(120),
  clasesPorPeriodo: z
    .number({ message: 'Ingresá la cantidad de clases' })
    .int('Debe ser un número entero')
    .positive('Debe ser mayor a 0'),
  fechaAlta: z.iso.date('Ingresá una fecha válida'),
});

export type ActualizarAlumnoForm = z.infer<typeof actualizarAlumnoSchema>;
