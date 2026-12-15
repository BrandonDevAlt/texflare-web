import { setupSteps } from './steps';

describe('setupSteps', () => {
  it('has unique ids and at least one role per step', () => {
    const ids = setupSteps.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of setupSteps) {
      expect(step.roles.length).toBeGreaterThan(0);
      expect(step.how.length).toBeGreaterThan(0);
    }
  });

  it('teaches raw material before products, recipes and orders', () => {
    const order = setupSteps.map((step) => step.id);
    expect(order.indexOf('materials')).toBeLessThan(order.indexOf('products'));
    expect(order.indexOf('material-stock')).toBeLessThan(
      order.indexOf('production'),
    );
    expect(order.indexOf('recipes')).toBeLessThan(order.indexOf('production'));
    expect(order.indexOf('customers')).toBeLessThan(order.indexOf('orders'));
  });

  it('only the recipe step is marked by hand', () => {
    expect(
      setupSteps.filter((s) => s.detect === 'manual').map((s) => s.id),
    ).toEqual(['recipes']);
  });
});
