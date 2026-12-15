import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi } from '@/shared/testing/mock-api';
import { renderPage, testUser } from '@/shared/testing/render';
import { ContextSwitcher } from './context-switcher';

afterEach(() => {
  vi.unstubAllGlobals();
});

const branches = [
  {
    id: 'b1',
    name: 'Taller Central',
    code: 'central',
    address: null,
    isActive: true,
  },
  { id: 'b2', name: 'Local Sur', code: 'sur', address: null, isActive: true },
  {
    id: 'b3',
    name: 'Cerrada',
    code: 'cerrada',
    address: null,
    isActive: false,
  },
];

const twoBusinesses = testUser({
  memberships: [
    {
      tenantId: 'tenant-1',
      tenantName: 'Deportes Norte',
      roles: ['owner'],
      isOwner: true,
      defaultBranchId: 'b1',
    },
    {
      tenantId: 'tenant-2',
      tenantName: 'Confecciones Sur',
      roles: ['sales'],
      isOwner: false,
      defaultBranchId: null,
    },
  ],
  activeBranchId: 'b1',
});

describe('ContextSwitcher', () => {
  it('offers only active branches and switches with the tenant from the session', async () => {
    const calls = mockApi({
      'GET /api/v1/branches': () => ({
        body: {
          data: branches,
          meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
        },
      }),
      'POST /api/v1/auth/switch-tenant': () => ({
        body: testUser({ activeBranchId: 'b2' }),
      }),
    });
    const user = userEvent.setup();
    renderPage(<ContextSwitcher />, {
      user: testUser({ activeBranchId: 'b1' }),
    });

    await user.click(
      await screen.findByRole('button', { name: /Negocio y sede/ }),
    );
    expect(screen.queryByRole('menuitem', { name: 'Cerrada' })).toBeNull();
    await user.click(
      await screen.findByRole('menuitem', { name: 'Local Sur' }),
    );

    await waitFor(() =>
      expect(calls.some((call) => call.path.endsWith('switch-tenant'))).toBe(
        true,
      ),
    );
    expect(calls.find((call) => call.method === 'POST')?.body).toEqual({
      tenantId: 'tenant-1',
      branchId: 'b2',
    });
  });

  it('shows the business selector only with several memberships', async () => {
    mockApi({
      'GET /api/v1/branches': () => ({
        body: {
          data: branches,
          meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
        },
      }),
    });
    renderPage(<ContextSwitcher />, { user: twoBusinesses });
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: /Negocio y sede/ }),
    );
    expect(await screen.findByText('Negocio')).toBeInTheDocument();
  });

  it('shows just the business name with a single membership', async () => {
    mockApi({
      'GET /api/v1/branches': () => ({
        body: {
          data: branches,
          meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
        },
      }),
    });
    renderPage(<ContextSwitcher />, { user: testUser() });
    expect(await screen.findByText('Deportes Norte')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Negocio y sede/ })).toBeNull();
  });
});
