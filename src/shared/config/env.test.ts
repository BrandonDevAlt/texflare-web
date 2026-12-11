import { parseEnv } from './env';

describe('parseEnv', () => {
  it('applies defaults', () => {
    expect(parseEnv({})).toEqual({
      VITE_API_BASE_URL: '/api/v1',
      VITE_APP_NAME: 'Texflare',
    });
  });

  it('fails with a clear message when a value is invalid', () => {
    expect(() => parseEnv({ VITE_API_BASE_URL: '' })).toThrow(
      /VITE_API_BASE_URL/,
    );
  });
});
