import { defineConfig } from 'orval';

// Source of the contract: the running API (`OPENAPI_URL`) or the versioned copy.
const input = process.env.OPENAPI_URL ?? '../docs/api/openapi.json';

export default defineConfig({
  api: {
    input,
    output: {
      mode: 'split',
      target: 'src/shared/api/generated/endpoints.ts',
      schemas: 'src/shared/api/generated/models',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      override: {
        mutator: {
          path: 'src/shared/api/http-client.ts',
          name: 'httpClient',
        },
      },
    },
  },
});
