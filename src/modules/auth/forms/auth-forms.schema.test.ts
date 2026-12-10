import { forgotPasswordFormSchema } from './forgot-password.schema';
import { resetPasswordFormSchema } from './reset-password.schema';
import { signUpFormSchema } from './sign-up.schema';

const validSignUp = {
  email: 'maria@negocio.com',
  password: 'una-clave-larga-123',
  businessName: 'Ropa Norte',
  branchName: 'Taller Central',
  branchAddress: '',
};

describe('signUpFormSchema', () => {
  it('accepts valid data with an empty optional address', () => {
    expect(signUpFormSchema.safeParse(validSignUp).success).toBe(true);
  });

  it('requires a password of at least 12 characters', () => {
    const result = signUpFormSchema.safeParse({
      ...validSignUp,
      password: 'corta',
    });
    expect(result.success).toBe(false);
  });

  it('requires business and branch names', () => {
    const result = signUpFormSchema.safeParse({
      ...validSignUp,
      businessName: ' ',
      branchName: 'a',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual([
        'businessName',
        'branchName',
      ]);
    }
  });
});

describe('resetPasswordFormSchema', () => {
  it('requires both passwords to match', () => {
    const result = resetPasswordFormSchema.safeParse({
      password: 'una-clave-larga-123',
      confirmPassword: 'otra-clave-larga-123',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['confirmPassword']);
    }
  });

  it('accepts matching long passwords', () => {
    expect(
      resetPasswordFormSchema.safeParse({
        password: 'una-clave-larga-123',
        confirmPassword: 'una-clave-larga-123',
      }).success,
    ).toBe(true);
  });
});

describe('forgotPasswordFormSchema', () => {
  it('rejects malformed emails', () => {
    expect(forgotPasswordFormSchema.safeParse({ email: 'x' }).success).toBe(
      false,
    );
  });
});
