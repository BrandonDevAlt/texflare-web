/** Public auth screens: sending a signed-in user back to them would loop. */
const AUTH_PATHS = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
];

function isAuthPath(target: string): boolean {
  const path = target.split(/[?#]/)[0] ?? '';
  return AUTH_PATHS.includes(path);
}

/** Only same-app paths are valid return targets (no open redirects). */
export function safeRedirect(target: unknown): string {
  if (
    typeof target === 'string' &&
    target.startsWith('/') &&
    !target.startsWith('//') &&
    !target.startsWith('/\\') &&
    !isAuthPath(target)
  ) {
    return target;
  }
  return '/';
}
