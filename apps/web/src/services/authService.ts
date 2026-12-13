import type { Session } from '@supabase/supabase-js';
import {
  crearProfeSchema,
  loginSchema,
  restablecerSchema,
  type CrearProfeInput,
  type LoginInput,
  type RestablecerInput,
} from './authSchemas';
import type { TipoEnlace } from '@/lib/enlace';
import { apiRequestPublic } from './api/client';
import { setupSchema, usuarioSchema } from './api/schemas';
import { supabase } from './supabase';
import type { Usuario } from './types';

export type SesionAuth = Session;

function mensajeDeError(message: string): string {
  const normalizado = message.toLowerCase();

  if (normalizado.includes('invalid login credentials')) {
    return 'Email o contraseña incorrectos';
  }

  if (normalizado.includes('email not confirmed')) {
    return 'El email todavía no está confirmado';
  }

  if (normalizado.includes('too many requests')) {
    return 'Demasiados intentos. Probá de nuevo en unos minutos';
  }

  if (normalizado.includes('captcha')) {
    return 'No pudimos verificar la seguridad. Recargá la página e intentá de nuevo';
  }

  return 'No se pudo iniciar sesión';
}

function mensajeDeRecuperacion(message: string): string {
  const normalizado = message.toLowerCase();

  if (normalizado.includes('rate limit') || normalizado.includes('too many requests')) {
    return 'Demasiados envíos. Probá de nuevo en unos minutos';
  }

  if (normalizado.includes('captcha')) {
    return 'No pudimos verificar la seguridad. Recargá la página e intentá de nuevo';
  }

  return 'No se pudo enviar el email de recuperación';
}

function mensajeDePassword(message: string): string {
  const normalizado = message.toLowerCase();

  if (normalizado.includes('should be different')) {
    return 'La contraseña nueva tiene que ser distinta a la anterior';
  }

  if (normalizado.includes('session') || normalizado.includes('expired')) {
    return 'El enlace expiró. Pedí uno nuevo';
  }

  return 'No se pudo actualizar la contraseña';
}

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error('No se pudo recuperar la sesión');
  }

  return data.session;
}

export function onAuthStateChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

export async function signIn(input: LoginInput, captchaToken?: string): Promise<Session> {
  const parsed = loginSchema.parse(input);
  const { data, error } = await supabase.auth.signInWithPassword({
    ...parsed,
    ...(captchaToken ? { options: { captchaToken } } : {}),
  });

  if (error) {
    throw new Error(mensajeDeError(error.message));
  }

  if (!data.session) {
    throw new Error('No se pudo iniciar sesión');
  }

  return data.session;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error('No se pudo cerrar sesión');
  }
}

export async function consultarSetup(): Promise<boolean> {
  const setup = await apiRequestPublic('/auth/setup', setupSchema);

  return setup.hayProfe;
}

export async function crearProfe(input: CrearProfeInput): Promise<Usuario> {
  const resultado = crearProfeSchema.safeParse(input);

  if (!resultado.success) {
    throw new Error('Revisá los datos del formulario');
  }

  return apiRequestPublic('/auth/profe', usuarioSchema, {
    method: 'POST',
    body: {
      nombre: resultado.data.nombre,
      email: resultado.data.email,
      password: resultado.data.password,
    },
  });
}

/**
 * Verifica el token del enlace (invitación o recuperación) y deja una sesión
 * temporal. Se llama solo cuando la persona toca "Continuar", nunca al cargar
 * la página.
 */
export async function verificarEnlace(tokenHash: string, tipo: TipoEnlace): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: tipo,
  });

  if (error) {
    throw error;
  }
}

export async function resetPassword(email: string, captchaToken?: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/restablecer-contrasena`,
    ...(captchaToken ? { captchaToken } : {}),
  });

  if (!error) {
    return;
  }

  const normalizado = error.message.toLowerCase();

  if (normalizado.includes('not found')) {
    return;
  }

  throw new Error(mensajeDeRecuperacion(error.message));
}

export async function updatePassword(input: RestablecerInput): Promise<void> {
  const resultado = restablecerSchema.safeParse(input);

  if (!resultado.success) {
    throw new Error('Revisá los datos del formulario');
  }

  const { error } = await supabase.auth.updateUser({
    password: resultado.data.password,
  });

  if (error) {
    throw new Error(mensajeDePassword(error.message));
  }
}
