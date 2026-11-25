import type { Session } from '@supabase/supabase-js';
import { loginSchema, type LoginInput } from './authSchemas';
import { supabase } from './supabase';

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

  return 'No se pudo iniciar sesión';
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

export async function signIn(input: LoginInput): Promise<Session> {
  const parsed = loginSchema.parse(input);
  const { data, error } = await supabase.auth.signInWithPassword(parsed);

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
