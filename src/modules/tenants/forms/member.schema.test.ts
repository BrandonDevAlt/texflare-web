import { addMemberFormSchema } from './member.schema';

describe('addMemberFormSchema', () => {
  it('normalizes the email and requires a role', () => {
    expect(
      addMemberFormSchema.parse({
        email: ' Rosa@Norte.demo ',
        roles: ['sales'],
      }),
    ).toEqual({ email: 'rosa@norte.demo', roles: ['sales'] });
    expect(
      addMemberFormSchema.safeParse({ email: 'rosa@norte.demo', roles: [] })
        .success,
    ).toBe(false);
    expect(
      addMemberFormSchema.safeParse({ email: 'no-es-correo', roles: ['sales'] })
        .success,
    ).toBe(false);
  });

  it('refuses the owner role', () => {
    expect(
      addMemberFormSchema.safeParse({ email: 'a@b.co', roles: ['owner'] })
        .success,
    ).toBe(false);
  });
});
