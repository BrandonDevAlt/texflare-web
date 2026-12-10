# tienda-frontend

SPA web de **Tienda** (nombre provisional): React + Vite + TypeScript. Consume la API de `tienda-backend`.

La decisión y las reglas están en la raíz del workspace:

- [ADR-0005](../docs/adr/0005-stack-frontend.md): stack y organización.
- [docs/frontend/base.md](../docs/frontend/base.md): estructura, comandos y conexión con la API.
- [docs/frontend/modulos.md](../docs/frontend/modulos.md): módulos, rutas, endpoints y roles.
- [docs/frontend/diseno.md](../docs/frontend/diseno.md): diseño visual (pendiente).

## Requisitos

Node.js 24+ y pnpm 12 (o bun). Un solo lockfile: `pnpm-lock.yaml`.

## Primeros pasos

```bash
pnpm install
cp .env.example .env        # opcional: hay valores por defecto

# En otra terminal, el backend (ver tienda-backend/README.md)
#   docker compose up -d && pnpm db:migrate && pnpm db:seed && pnpm start:dev

pnpm dev                    # http://localhost:5173 (proxy /api -> http://localhost:3000)
```

Usuario de demo (seed del backend): `owner@norte.demo` / `demo-password-123`.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Vite con proxy a la API |
| `pnpm build` | Typecheck + build estático en `dist/` |
| `pnpm preview` | Sirve `dist/` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | Oxlint |
| `pnpm format` | Prettier |
| `pnpm test` | Vitest |
| `pnpm api:generate` | Regenera `src/shared/api/generated` desde el OpenAPI |

`api:generate` lee `OPENAPI_URL` (por ejemplo `http://localhost:3000/openapi.json`) o, si no está definida, la copia `../docs/api/openapi.json`. El código generado **se commitea** y **no se edita a mano**.

## Estructura

```text
src/
├── main.tsx · app.tsx · router.tsx
├── modules/        # un módulo por área de negocio (hoy: auth, dashboard, tenants)
│   └── <feature>/  # index.ts, routes.tsx, pages/, forms/, (components/, api/)
└── shared/         # api, auth, config, layout, ui, lib, router, testing
```

Reglas (las hace cumplir `src/architecture.test.ts`):

1. Un módulo no importa de otro módulo.
2. `shared/` no importa de `modules/`.
3. Solo `router.tsx` junta los módulos.

## Agregar un módulo

1. Crear `src/modules/<feature>/` con `index.ts` que exporte un `AppModule` (`createPublicRoutes`, `createProtectedRoutes`, `navItems`).
2. Registrarlo en la lista de `src/router.tsx`.
3. Usar el cliente generado (`@/shared/api/generated/endpoints`); si necesita datos de otra área, usar `shared/pickers/` y `shared/api/query-keys.ts`.
4. `navItems[].roles` define quién ve el menú (solo visibilidad; el backend decide).

## Notas

- La sesión es una cookie `HttpOnly`; no se guarda ningún token en el navegador.
- El OpenAPI no declara cuerpos de respuesta (se generan como `void`); la app los valida con Zod en el borde (`shared/api/response-schemas.ts`, `shared/auth/session.schema.ts`, `modules/*/api/schemas.ts`).
- Estilos: sin tokens de diseño todavía (`src/styles/globals.css`). Los componentes de `shared/ui` son neutros.
