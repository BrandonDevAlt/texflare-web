import { ApiError, parseApiError } from './api-error';

describe('parseApiError', () => {
  it('reads the single error format of the API', () => {
    const error = parseApiError(400, {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Los datos enviados no son válidos',
        details: [{ path: 'email', message: 'Correo no válido' }],
        requestId: 'req-1',
      },
    });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.requestId).toBe('req-1');
    expect(error.fieldMessage('email')).toBe('Correo no válido');
    expect(error.fieldMessage('other')).toBeUndefined();
  });

  it('falls back to a generic error for unknown bodies', () => {
    const error = parseApiError(502, '<html>bad gateway</html>');
    expect(error.status).toBe(502);
    expect(error.code).toBe('UNKNOWN_ERROR');
  });
});
