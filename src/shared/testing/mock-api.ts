type Handler = (request: { body: unknown; url: URL }) => {
  status?: number;
  body?: unknown;
};

export interface RecordedCall {
  method: string;
  path: string;
  body: unknown;
}

/**
 * Stubs `fetch` with handlers keyed by `"METHOD /api/v1/path"` (no query string).
 * Returns the recorded calls so tests can assert what was sent.
 */
export function mockApi(handlers: Record<string, Handler>): RecordedCall[] {
  const calls: RecordedCall[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((input: string, init: RequestInit = {}) => {
      const url = new URL(input, 'http://localhost');
      const method = (init.method ?? 'GET').toUpperCase();
      const body =
        typeof init.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : undefined;
      calls.push({ method, path: url.pathname, body });

      const handler = handlers[`${method} ${url.pathname}`];
      if (!handler) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              error: { code: 'NOT_FOUND', message: 'Recurso no encontrado' },
            }),
            { status: 404 },
          ),
        );
      }
      const { status = 200, body: responseBody } = handler({ body, url });
      return Promise.resolve(
        new Response(
          responseBody === undefined ? null : JSON.stringify(responseBody),
          { status },
        ),
      );
    }),
  );
  return calls;
}

export function apiError(code: string, message: string) {
  return { error: { code, message, details: [], requestId: 'req-test' } };
}
