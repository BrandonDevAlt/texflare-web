import { render, screen } from '@testing-library/react';
import { AppSplash, RoutePending } from './app-splash';

describe('loading screens', () => {
  it('announce loading to assistive tech without visible text', () => {
    render(<AppSplash />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('shows a route bar that reads as loading', () => {
    render(<RoutePending />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando pantalla…');
  });
});
