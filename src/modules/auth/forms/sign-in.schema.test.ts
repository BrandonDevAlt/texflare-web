import { signInFormSchema } from './sign-in.schema';

describe('signInFormSchema', () => {
  it('accepts valid credentials', () => {
    expect(
      signInFormSchema.safeParse({ email: 'a@b.co', password: 'x' }).success,
    ).toBe(true);
  });

  it('reports each invalid field', () => {
    const result = signInFormSchema.safeParse({ email: 'nope', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path[0]);
      expect(paths).toEqual(['email', 'password']);
    }
  });
});
