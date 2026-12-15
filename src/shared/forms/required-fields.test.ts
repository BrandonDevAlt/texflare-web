import { z } from 'zod';
import { requiredFieldNames } from './required-fields';

describe('requiredFieldNames', () => {
  it('flags only the fields that cannot be empty', () => {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email().or(z.literal('')),
      notes: z.string(),
      phone: z.string().optional(),
      qty: z.string().min(1, 'Requerido'),
    });
    expect([...requiredFieldNames(schema)].sort()).toEqual(['name', 'qty']);
  });

  it('returns nothing for schemas without a shape', () => {
    expect(requiredFieldNames(z.string()).size).toBe(0);
  });
});
