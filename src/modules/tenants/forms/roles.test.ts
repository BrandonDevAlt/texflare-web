import { isAssignable, sameRoles, toggleRole } from './roles';

describe('roles helpers', () => {
  it('adds a role keeping the canonical order', () => {
    expect(toggleRole(['delivery'], 'admin')).toEqual(['admin', 'delivery']);
  });

  it('removes a role that was selected', () => {
    expect(toggleRole(['admin', 'sales'], 'admin')).toEqual(['sales']);
  });

  it('compares role sets without caring about order', () => {
    expect(sameRoles(['sales', 'admin'], ['admin', 'sales'])).toBe(true);
    expect(sameRoles(['sales'], ['admin'])).toBe(false);
  });

  it('never treats the owner as assignable', () => {
    expect(isAssignable('owner')).toBe(false);
    expect(isAssignable('sales')).toBe(true);
  });
});
