import { z } from 'zod';
import { parseCount, parseQuantity, parseToCents } from './numbers';

/** Form fields are strings; these Zod pieces validate them before conversion. */
export const requiredText = (max = 200) =>
  z
    .string()
    .trim()
    .min(1, 'Este campo es obligatorio')
    .max(max, `Máximo ${max} caracteres`);

export const optionalText = (max = 500) =>
  z.string().trim().max(max, `Máximo ${max} caracteres`);

export const moneyText = z
  .string()
  .refine(
    (value) => parseToCents(value) !== undefined,
    'Importe inválido (ej. 25.50)',
  );

export const optionalMoneyText = z
  .string()
  .refine(
    (value) => value.trim() === '' || parseToCents(value) !== undefined,
    'Importe inválido (ej. 25.50)',
  );

export const countText = z
  .string()
  .refine(
    (value) => parseCount(value) !== undefined,
    'Ingresa un entero (0 o más)',
  );

export const positiveCountText = z
  .string()
  .refine(
    (value) => (parseCount(value) ?? 0) > 0,
    'Ingresa un entero mayor que 0',
  );

export const quantityText = z
  .string()
  .refine(
    (value) => (parseQuantity(value) ?? 0) > 0,
    'Ingresa una cantidad mayor que 0 (hasta 3 decimales)',
  );

export const optionalQuantityText = z
  .string()
  .refine(
    (value) => value.trim() === '' || parseQuantity(value) !== undefined,
    'Cantidad inválida (hasta 3 decimales)',
  );

/** `''` means "not sent"; anything else is sent trimmed. */
export function omitEmpty(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

/** For PATCH: an emptied field is sent as `null` to clear it. */
export function nullIfEmpty(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
