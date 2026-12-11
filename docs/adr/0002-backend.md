# ADR 0002: Backend

- Status: accepted (Fase 14)
- Date: 2026-12-10

## Decision

Use Next.js Route Handlers, PostgreSQL, Drizzle ORM, and Better Auth. This keeps the backend in the existing Next.js deployment and uses typed SQL migrations with server-verified, cookie-based sessions.

The installed stack is Next.js 16.5.1, Better Auth 1.7.30, Drizzle ORM 0.45.4, drizzle-kit 0.31.11, PGlite 0.6.3, and postgres.js 3.4.11. Versions come from the lockfile.

Docker CLI is installed but its daemon is unavailable in this environment. Development and integration tests therefore use PGlite, the PostgreSQL WASM build, with a persistent local data directory. `DATABASE_URL=postgres://...` selects PostgreSQL through postgres.js when a server is available; `DATABASE_URL=pglite:...` selects PGlite. `docker-compose.yml` provides the PostgreSQL 18 local service for machines with a working Docker daemon.

## Consequences

- Drizzle schema and SQL migrations target PostgreSQL. PGlite runs the same PostgreSQL schema in local development and tests.
- PGlite is a single-process local fallback, not the production multi-user deployment database. Production must supply managed PostgreSQL through `DATABASE_URL`.
- Better Auth owns credential hashing, sessions, and httpOnly cookies. App data access still checks the authenticated user in each route and repository operation.
- Gemini credentials remain optional and unused in Fase 14; the integration is Fase 15.
