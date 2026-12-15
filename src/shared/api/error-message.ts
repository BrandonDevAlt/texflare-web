import { ZodError } from 'zod';
import { isApiError } from './api-error';

/** Message for the user. The API already sends `message` in Spanish. */
export function describeError(
  error: unknown,
  byStatus: Partial<Record<number, string>> = {},
): string {
  if (isApiError(error)) {
    const custom = byStatus[error.status];
    if (custom) {
      return custom;
    }
    if (error.status === 429) {
      return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
    }
    if (error.status === 403) {
      return 'No tienes permiso para esta acción.';
    }
    if (error.status >= 500) {
      return error.requestId
        ? `Ocurrió un error en el servidor (referencia ${error.requestId}).`
        : 'Ocurrió un error en el servidor.';
    }
    return error.message;
  }
  if (error instanceof ZodError) {
    return 'La respuesta del servidor no tiene el formato esperado.';
  }
  return 'No se pudo conectar con el servidor.';
}
