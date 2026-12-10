import type { AppModule } from '@/shared/router/app-module';
import { createAuthRoutes } from './routes';

export const authModule: AppModule = {
  name: 'auth',
  createPublicRoutes: createAuthRoutes,
};
