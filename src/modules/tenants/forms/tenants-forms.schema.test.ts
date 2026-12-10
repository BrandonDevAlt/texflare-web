import { createBranchFormSchema } from './branch.schema';
import { createTenantFormSchema } from './tenant.schema';

describe('createBranchFormSchema', () => {
  it('normalizes the code to lowercase', () => {
    const result = createBranchFormSchema.parse({
      name: 'Sede Centro',
      code: ' Centro-1 ',
      address: '',
    });
    expect(result.code).toBe('centro-1');
  });

  it('rejects invalid codes', () => {
    for (const code of ['a', 'con espacio', 'ñandú', 'x'.repeat(33)]) {
      expect(
        createBranchFormSchema.safeParse({ name: 'Sede', code, address: '' })
          .success,
      ).toBe(false);
    }
  });
});

describe('createTenantFormSchema', () => {
  it('requires a valid owner email', () => {
    expect(
      createTenantFormSchema.safeParse({
        businessName: 'Confecciones Sur',
        branchName: 'Taller Sur',
        ownerEmail: 'no-es-correo',
      }).success,
    ).toBe(false);
  });
});
