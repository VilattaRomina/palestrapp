import { toast } from 'sonner';
import { ApiRequestError } from '@/services/api/errors';

/** Toast de éxito para el resultado de una mutación. */
export function toastExito(mensaje: string): void {
  toast.success(mensaje);
}

/**
 * Toast de error para una mutación: usa el mensaje público de la API cuando
 * corresponde y un mensaje genérico como fallback. Nunca expone detalles
 * internos (stack, code ni details de la respuesta).
 */
export function toastError(error: unknown, mensajePorDefecto: string): void {
  toast.error(error instanceof ApiRequestError ? error.message : mensajePorDefecto);
}

/**
 * Toast de error con un mensaje ya resuelto y garantizado como seguro
 * (por ejemplo, los mensajes que arma el propio authService).
 */
export function toastErrorMensaje(mensaje: string): void {
  toast.error(mensaje);
}
