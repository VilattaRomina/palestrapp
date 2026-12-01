import { z } from 'zod';
import { LONGITUD_MINIMA_PASSWORD } from '@/lib/passwords';

const mensajePassword = `Mínimo ${LONGITUD_MINIMA_PASSWORD} caracteres`;

const passwordNuevaSchema = z
  .string()
  .min(LONGITUD_MINIMA_PASSWORD, mensajePassword)
  .max(200);

export const loginSchema = z.object({
  email: z.email('Ingresá un email válido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const crearProfeSchema = z
  .object({
    nombre: z.string().trim().min(1, 'Ingresá tu nombre').max(120),
    email: z.email('Ingresá un email válido'),
    password: passwordNuevaSchema,
    confirmacion: z.string().min(1, 'Repetí tu contraseña'),
  })
  .refine((valores) => valores.password === valores.confirmacion, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmacion'],
  });

export type CrearProfeInput = z.infer<typeof crearProfeSchema>;

export const olvideContrasenaSchema = z.object({
  email: z.email('Ingresá un email válido'),
});

export type OlvideContrasenaInput = z.infer<typeof olvideContrasenaSchema>;

export const restablecerSchema = z
  .object({
    password: passwordNuevaSchema,
    confirmacion: z.string().min(1, 'Repetí tu contraseña'),
  })
  .refine((valores) => valores.password === valores.confirmacion, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmacion'],
  });

export type RestablecerInput = z.infer<typeof restablecerSchema>;
