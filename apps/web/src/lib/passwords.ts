export const LONGITUD_MINIMA_PASSWORD = 12;

export type NivelFuerzaPassword = 'debil' | 'aceptable' | 'fuerte';

export interface FuerzaPassword {
  nivel: NivelFuerzaPassword;
  /** 0 a 3: cantidad de segmentos a iluminar en el medidor. */
  puntos: number;
  etiqueta: string;
}

function contarClases(password: string): number {
  let clases = 0;
  if (/[a-záéíóúñ]/.test(password)) clases += 1;
  if (/[A-ZÁÉÍÓÚÑ]/.test(password)) clases += 1;
  if (/[0-9]/.test(password)) clases += 1;
  if (/[^a-zA-Z0-9]/.test(password)) clases += 1;
  return clases;
}

/**
 * Evalúa la fortaleza de una contraseña de forma pura.
 * Reglas: longitud >= 12 suma un punto, longitud >= 16 suma otro,
 * tres o más clases de caracteres suma un tercero.
 * 0–1 punto = débil, 2 = aceptable, 3 = fuerte.
 */
export function fuerzaPassword(password: string): FuerzaPassword {
  const clases = contarClases(password);
  let puntos = 0;

  if (password.length >= LONGITUD_MINIMA_PASSWORD) puntos += 1;
  if (password.length >= 16) puntos += 1;
  if (clases >= 3) puntos += 1;

  const nivel: NivelFuerzaPassword = puntos <= 1 ? 'debil' : puntos === 2 ? 'aceptable' : 'fuerte';
  const etiqueta = nivel === 'debil' ? 'Débil' : nivel === 'aceptable' ? 'Aceptable' : 'Fuerte';

  return { nivel, puntos: Math.min(puntos, 3), etiqueta };
}
