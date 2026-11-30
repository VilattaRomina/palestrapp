import { z } from 'zod';

const passwordSchema = z.string().min(8, 'Mínimo 8 caracteres').max(200);

export const loginSchema = z.object({
  email: z.email('Ingresá un email válido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const crearProfeSchema = z
  .object({
    nombre: z.string().trim().min(1, 'Ingresá tu nombre').max(120),
    email: z.email('Ingresá un email válido'),
    password: passwordSchema,
    confirmacion: z.string().min(1, 'Repetí tu contraseña'),
  })
  .refine((valores) => valores.password === valores.confirmacion, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmacion'],
  });

export type CrearProfeInput = z.infer<typeof crearProfeSchema>;

export const recuperarSchema = z.object({
  email: z.email('Ingresá un email válido'),
});

export type RecuperarInput = z.infer<typeof recuperarSchema>;

export const restablecerSchema = z
  .object({
    password: passwordSchema,
    confirmacion: z.string().min(1, 'Repetí tu contraseña'),
  })
  .refine((valores) => valores.password === valores.confirmacion, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmacion'],
  });

export type RestablecerInput = z.infer<typeof restablecerSchema>;
