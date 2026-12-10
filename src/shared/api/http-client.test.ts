import { ApiError } from './api-error';
import { httpClient, setUnauthorizedHandler } from './http-client';

function respond(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('httpClient', () => {
  it('sends the cookie, drops the generated prefix and returns data and status', async () => {
    const fetchMock = respond(200, { ok: true });
    const result = await httpClient<{ data: unknown; status: number }>(
      '/api/v1/auth/me',
    );

    expect(result.data).toEqual({ ok: true });
    expect(result.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v1/auth/me');
    expect(init.credentials).toBe('include');
  });

  it('handles 204 without body', async () => {
    respond(204);
    const result = await httpClient<{ data: unknown; status: number }>(
      '/api/v1/auth/sign-out',
      { method: 'POST' },
    );
    expect(result.status).toBe(204);
    expect(result.data).toBeUndefined();
  });

  it('throws ApiError with the API error format', async () => {
    respond(409, {
      error: {
        code: 'CONFLICT',
        message: 'Stock insuficiente',
        requestId: 'r1',
      },
    });
    await expect(httpClient('/api/v1/orders/1/confirm')).rejects.toMatchObject({
      status: 409,
      code: 'CONFLICT',
      requestId: 'r1',
    });
  });

  it('notifies on 401 and still throws', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    respond(401, {
      error: { code: 'UNAUTHORIZED', message: 'No autenticado' },
    });

    await expect(httpClient('/api/v1/orders')).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledOnce();
  });
});
