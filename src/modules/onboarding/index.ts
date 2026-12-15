import { Rocket } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createOnboardingRoutes } from './routes';

export const onboardingModule: AppModule = {
  name: 'onboarding',
  createProtectedRoutes: createOnboardingRoutes,
  navItems: [
    {
      to: '/getting-started',
      label: 'Guía de inicio',
      order: 5,
      icon: Rocket,
      roles: ['admin', 'sales', 'production'],
    },
  ],
};
