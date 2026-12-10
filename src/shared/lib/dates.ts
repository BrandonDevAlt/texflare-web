/** The API sends ISO 8601 in UTC; the browser zone is only for display. */

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-EC', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium' }).format(
    new Date(iso),
  );
}
