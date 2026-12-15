import { env } from '../config/env';
import { LogoMark } from './logo-mark';

/** Full-screen loading: the logo being stitched and the name shimmering. */
export function AppSplash() {
  return (
    <div
      role="status"
      className="fade-in-late grid min-h-svh place-items-center bg-background"
    >
      <div className="flex flex-col items-center gap-4">
        <LogoMark animated className="size-14" />
        <span
          aria-hidden="true"
          className="wordmark-shimmer font-display text-3xl font-extrabold"
        >
          {env.VITE_APP_NAME}
        </span>
        <span className="sr-only">Cargando…</span>
      </div>
    </div>
  );
}

/** Thin bar shown while a screen's code loads after navigating. */
export function RoutePending() {
  return (
    <div role="status" className="fade-in-late">
      <div className="h-0.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="route-bar h-full w-1/4 rounded-full bg-flare" />
      </div>
      <span className="sr-only">Cargando pantalla…</span>
    </div>
  );
}
