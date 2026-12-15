import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pageSearchSchema } from '@/shared/router/use-page-search';
import { apiError, mockApi } from '@/shared/testing/mock-api';
import { renderPage, testUser } from '@/shared/testing/render';
import { AdminTenantsPage } from './admin-tenants-page';
import { BranchesPage } from './branches-page';
import { MembersPage } from './members-page';

afterEach(() => {
  vi.unstubAllGlobals();
});

const meta = { page: 1, pageSize: 20, total: 2, totalPages: 1 };
const branchRows = [
  {
    id: 'b1',
    name: 'Taller Central',
    code: 'central',
    address: 'Av. Central 100',
    isActive: true,
  },
  {
    id: 'b2',
    name: 'Sede Vieja',
    code: 'vieja',
    address: null,
    isActive: false,
  },
];

const admin = testUser({
  roles: ['admin'],
  memberships: [
    {
      tenantId: 'tenant-1',
      tenantName: 'Deportes Norte',
      roles: ['admin'],
      isOwner: false,
      defaultBranchId: 'b1',
    },
  ],
});

function renderBranches(user = admin) {
  return renderPage(<BranchesPage />, {
    path: '/branches',
    url: '/branches',
    validateSearch: (search) => pageSearchSchema.parse(search),
    user,
  });
}

describe('BranchesPage', () => {
  it('lists the branches with their state', async () => {
    mockApi({
      'GET /api/v1/branches': () => ({ body: { data: branchRows, meta } }),
    });
    renderBranches();

    expect(await screen.findByText('Taller Central')).toBeInTheDocument();
    expect(screen.getByText('Sede Vieja')).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('Inactiva')).toBeInTheDocument();
  });

  it('hides management actions from roles that only view', async () => {
    mockApi({
      'GET /api/v1/branches': () => ({ body: { data: branchRows, meta } }),
    });
    renderBranches(testUser({ roles: ['sales'] }));

    expect(await screen.findByText('Taller Central')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nueva sede' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Desactivar/ })).toBeNull();
  });

  it('creates a branch with a normalized code and no empty address', async () => {
    const calls = mockApi({
      'GET /api/v1/branches': () => ({ body: { data: branchRows, meta } }),
      'POST /api/v1/branches': () => ({ status: 201, body: branchRows[0] }),
    });
    const user = userEvent.setup();
    renderBranches();

    await user.click(await screen.findByRole('button', { name: 'Nueva sede' }));
    await user.type(screen.getByLabelText('Nombre de la sede'), 'Sede Sur');
    await user.type(screen.getByLabelText(/^Código/), 'SUR');
    await user.click(screen.getByRole('button', { name: 'Crear sede' }));

    await screen.findByRole('button', { name: 'Nueva sede' });
    const post = calls.find((call) => call.method === 'POST');
    expect(post?.body).toEqual({ name: 'Sede Sur', code: 'sur' });
  });

  it('asks before deactivating and shows the backend conflict message', async () => {
    const calls = mockApi({
      'GET /api/v1/branches': () => ({ body: { data: [branchRows[0]], meta } }),
      'DELETE /api/v1/branches/b1': () => ({
        status: 409,
        body: apiError(
          'CONFLICT',
          'El negocio debe conservar al menos una sede activa',
        ),
      }),
    });
    const user = userEvent.setup();
    renderBranches();

    await user.click(
      await screen.findByRole('button', { name: 'Desactivar Taller Central' }),
    );
    expect(calls.some((call) => call.method === 'DELETE')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Sí, desactivar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El negocio debe conservar al menos una sede activa',
    );
  });

  it('sends null to clear the address when editing', async () => {
    const calls = mockApi({
      'GET /api/v1/branches': () => ({ body: { data: [branchRows[0]], meta } }),
      'PATCH /api/v1/branches/b1': () => ({
        body: { ...branchRows[0], address: null },
      }),
    });
    const user = userEvent.setup();
    renderBranches();

    await user.click(
      await screen.findByRole('button', { name: 'Editar Taller Central' }),
    );
    await user.clear(screen.getByLabelText(/Dirección/));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    await screen.findByRole('button', { name: 'Editar Taller Central' });
    const patch = calls.find((call) => call.method === 'PATCH');
    expect(patch?.body).toEqual({ name: 'Taller Central', address: null });
  });
});

describe('MembersPage', () => {
  const members = [
    {
      membershipId: 'm1',
      userId: 'u1',
      email: 'owner@norte.demo',
      isOwner: true,
      isActive: true,
      roles: ['owner'],
    },
    {
      membershipId: 'm2',
      userId: 'u2',
      email: 'ventas@norte.demo',
      isOwner: false,
      isActive: true,
      roles: ['sales'],
    },
  ];

  function renderMembers() {
    return renderPage(<MembersPage />, {
      path: '/members',
      url: '/members',
      validateSearch: (search) => pageSearchSchema.parse(search),
      user: admin,
    });
  }

  it('shows the owner read-only and replaces roles of the others', async () => {
    const calls = mockApi({
      'GET /api/v1/members': () => ({ body: { data: members, meta } }),
      'PUT /api/v1/members/m2/roles': () => ({ status: 204 }),
    });
    const user = userEvent.setup();
    renderMembers();

    const ownerRow = (await screen.findByText('owner@norte.demo')).closest(
      'tr',
    );
    expect(ownerRow).not.toBeNull();
    expect(within(ownerRow as HTMLElement).queryByRole('checkbox')).toBeNull();
    expect(
      within(ownerRow as HTMLElement).getByText('Propietario'),
    ).toBeInTheDocument();

    const save = screen.getByRole('button', {
      name: 'Guardar roles de ventas@norte.demo',
    });
    expect(save).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: 'Distribución' }));
    expect(save).toBeEnabled();
    await user.click(save);

    expect(await screen.findByText('Roles guardados.')).toBeInTheDocument();
    const put = calls.find((call) => call.method === 'PUT');
    expect(put?.body).toEqual({ roles: ['sales', 'delivery'] });
  });

  it('offers reset and remove for members but never for the owner', async () => {
    mockApi({
      'GET /api/v1/members': () => ({
        body: {
          data: [
            ...members,
            { ...members[1], membershipId: 'm3', email: 'admin@norte.demo' },
          ],
          meta,
        },
      }),
    });
    renderMembers();
    await screen.findByText('owner@norte.demo');

    expect(
      screen.queryByRole('button', { name: /owner@norte.demo/ }),
    ).toBeNull();
    expect(
      screen.getByRole('button', {
        name: 'Quitar a ventas@norte.demo del negocio',
      }),
    ).toBeInTheDocument();
  });

  it('issues a new temporary password after confirming', async () => {
    const calls = mockApi({
      'GET /api/v1/members': () => ({ body: { data: members, meta } }),
      'POST /api/v1/members/m2/reset-password': () => ({
        status: 201,
        body: { temporaryPassword: 'nueva-temporal-123' },
      }),
    });
    const user = userEvent.setup();
    renderMembers();

    await user.click(
      await screen.findByRole('button', {
        name: 'Restablecer contraseña de ventas@norte.demo',
      }),
    );
    expect(calls.some((call) => call.method === 'POST')).toBe(false);
    await user.click(
      screen.getByRole('button', { name: 'Generar contraseña' }),
    );

    expect(
      await screen.findByLabelText('Contraseña temporal'),
    ).toHaveTextContent('nueva-temporal-123');
  });

  it('removes a member after confirming', async () => {
    const calls = mockApi({
      'GET /api/v1/members': () => ({ body: { data: members, meta } }),
      'DELETE /api/v1/members/m2': () => ({ status: 204 }),
    });
    const user = userEvent.setup();
    renderMembers();

    await user.click(
      await screen.findByRole('button', {
        name: 'Quitar a ventas@norte.demo del negocio',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Quitar' }));

    await vi.waitFor(() =>
      expect(
        calls.some(
          (call) => call.method === 'DELETE' && call.path.endsWith('/m2'),
        ),
      ).toBe(true),
    );
  });
});

describe('AdminTenantsPage', () => {
  it('is only for the superadmin', async () => {
    renderPage(<AdminTenantsPage />, { user: testUser() });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Solo el superadmin',
    );
  });

  it('creates a business and tells where the invitation went', async () => {
    const calls = mockApi({
      'POST /api/v1/admin/tenants': () => ({ status: 201, body: {} }),
    });
    const user = userEvent.setup();
    renderPage(<AdminTenantsPage />, {
      user: testUser({ isSuperadmin: true, memberships: [], roles: [] }),
    });

    await user.type(
      await screen.findByLabelText('Nombre del negocio'),
      'Confecciones Sur',
    );
    await user.type(
      screen.getByLabelText('Nombre de la primera sede'),
      'Taller Sur',
    );
    await user.type(
      screen.getByLabelText('Correo del propietario'),
      'dueno@sur.com',
    );
    await user.click(screen.getByRole('button', { name: 'Crear negocio' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'dueno@sur.com',
    );
    expect(calls[0]?.body).toEqual({
      businessName: 'Confecciones Sur',
      branchName: 'Taller Sur',
      ownerEmail: 'dueno@sur.com',
    });
  });
});
