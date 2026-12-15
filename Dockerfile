# syntax=docker/dockerfile:1

# ---- build: static bundle (VITE_API_BASE_URL defaults to /api/v1, same origin) ----
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json ./
# pnpm-lock.yaml is the canonical lockfile; bun resolves here like the backend image.
RUN bun install
COPY . .
RUN bun run build

# ---- runtime: nginx serves the SPA and proxies the API ----
FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
