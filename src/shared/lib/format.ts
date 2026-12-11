import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export { formatCents } from './money';

/** "Jueves 10 de diciembre". */
export function formatLongDate(date: Date): string {
  const text = format(date, "EEEE d 'de' MMMM", { locale: es });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "10 Dic". */
export function formatShortDate(date: Date): string {
  const text = format(date, 'd MMM', { locale: es }).replace('.', '');
  return text.replace(
    / (\p{L})/u,
    (_, letter: string) => ` ${letter.toUpperCase()}`,
  );
}
