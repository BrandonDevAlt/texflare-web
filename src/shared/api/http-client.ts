import { env } from '../config/env';
import { parseApiError } from './api-error';

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | undefined;

/** The app registers what happens on `401` (clear the session, go to login). */
export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }
  const text = await response.text();
  if (text === '') {
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * The only HTTP client of the app. Orval calls it for every generated endpoint
 * (mutator), so cookies, errors and `401` are handled in one place.
 * Never log the body: it may contain personal data.
 */
export async function httpClient<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  const target = url.startsWith('http')
    ? url
    : `${env.VITE_API_BASE_URL}${stripPrefix(url)}`;
  const response = await fetch(target, {
    ...options,
    headers,
    credentials: 'include',
  });
  const data = await readBody(response);

  if (!response.ok) {
    if (response.status === 401) {
      onUnauthorized?.();
    }
    throw parseApiError(response.status, data);
  }

  return { data, status: response.status, headers: response.headers } as T;
}

/** Generated paths include the `/api/v1` server prefix; the base URL replaces it. */
function stripPrefix(url: string): string {
  return url.replace(/^\/api\/v1/, '');
}
