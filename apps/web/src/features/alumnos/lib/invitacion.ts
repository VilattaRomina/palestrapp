/**
 * Mensaje de invitación por WhatsApp que recibe el alumno con el link para
 * definir su contraseña.
 */
export function mensajeInvitacion(nombre: string, linkInvitacion: string): string {
  return `¡Hola ${nombre}! Te invito a la app de la palestra. Para crear tu contraseña, abrí este link y seguí los pasos: ${linkInvitacion}`;
}

/** URL de WhatsApp con el mensaje precargado para compartir el link. */
export function urlWhatsApp(mensaje: string): string {
  return `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
}

/** Copia el texto al portapapeles. Devuelve false si el navegador no lo permite. */
export async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
