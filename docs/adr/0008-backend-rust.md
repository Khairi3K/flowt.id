# ADR 0008: Backend Rust

- Status: proposed (owner requested implementation)
- Date: 2027-01-02
- Replaces: ADR 0002 for the planned backend implementation. The old Next.js backend remains active until migration and compatibility checks finish.

## Context

The current backend lives in Next.js Route Handlers and uses PostgreSQL through Drizzle/PGlite, Better Auth, and a mock-capable Gemini adapter. The frontend already has local and API implementations for `Repository` and `AuthClient`; `AssistantClient` has API and mock implementations. Business data is currently carried by the `BusinessRepository` snapshot interface and the personal API also stores app-wide snapshots. The browser uses same-origin `/api/*` URLs.

Current server routes and methods:

| Route | Methods / behavior |
| --- | --- |
| `/api/assistant` | POST, streaming response |
| `/api/assistant/drafts/[id]` | draft lookup |
| `/api/assistant/drafts/[id]/confirm` | confirm draft |
| `/api/assistant/drafts/[id]/reject` | reject draft |
| `/api/assistant/quota` | GET, POST |
| `/api/assistant/upload` | POST |
| `/api/auth/[...all]` | Better Auth catch-all |
| `/api/conversations` | GET, POST |
| `/api/conversations/[id]` | conversation operations |
| `/api/conversations/[id]/messages` | conversation message operations |
| `/api/data` | GET, PUT, DELETE app snapshot |
| `/api/demo` | POST demo login/bootstrap |
| `/api/import-local` | POST local data import |
| `/api/imports` | POST transaction import |
| `/api/plan` | PUT plan update |
| `/api/profile/onboarding` | GET, POST |
| `/api/settings` | GET, PUT |
| `/api/shared/links` | GET, PUT |
| `/api/shared/[token]` | token-authorized shared view |

There are no Server Actions. `proxy.ts` only guards page navigation by checking a session cookie. Server environment access is centralized in `src/server/env.ts`, with DB/auth/AI access in `src/server/db/`, `src/server/auth.ts`, and `src/server/ai/`. `next.config.ts` supplies response security headers.

## Decision

- Add a same-repository `backend/` Cargo project. Use axum 0.8.9, tokio 1.55.1, sqlx 0.9.1, serde 1.x, tracing 0.1, and utoipa 6.0.0. Versions were checked against the latest crate pages on docs.rs on the decision date. SQLx 0.9.1 declares Rust 1.94.0 as its minimum; the local toolchain is Rust 1.100.1.
- Keep handler → service/domain → repository boundaries. Use SQLx migrations and PostgreSQL; do not introduce a generic repository framework. Domain rules remain pure and use `i64` minor units.
- Use a random opaque session token, store only its cryptographic hash in PostgreSQL, and return it in an HttpOnly, Secure-in-production, SameSite=Lax cookie. Enforce same-origin `Origin`/`Host` checks for state-changing browser requests and add per-IP plus per-account rate limits to login/register. Hash passwords with Argon2id. Never log request bodies, credentials, session values, or financial payloads.
- Keep Next.js as the only browser origin. Next.js rewrites `/api/:path*` to an internal `FLOWT_BACKEND_URL`; the Rust service does not enable permissive CORS. The proxy is server-to-server and preserves cookies and streaming responses.
- Generate TypeScript API definitions from the Rust-generated OpenAPI document using `openapi-typescript`; commit the generated output and make CI check it is current.
- Provide PostgreSQL through the existing Docker Compose service. For production, deploy the Rust container and managed PostgreSQL, with Next.js configured to reach the Rust service over a private network. No deploy target is selected in this ADR.

## Consequences

- Next.js data/auth/assistant route handlers must be retired only after Rust endpoints and E2E parity are complete. Frontend components remain unchanged; adapters continue to select local or API mode.
- PostgreSQL integration tests require a real PostgreSQL service. Unit domain tests remain DB-free.
- The current snapshot-shaped personal and business interfaces require careful compatibility work; normalized tables and filtered/paginated transaction queries must preserve visible behavior and user isolation.
- The existing demo account is development-only and must never be seeded in production.

## Sources

- [axum 0.8.9](https://docs.rs/crate/axum/latest)
- [tokio 1.55.1](https://docs.rs/crate/tokio/latest)
- [sqlx 0.9.1](https://docs.rs/crate/sqlx/latest)
- [utoipa 6.0.0](https://docs.rs/crate/utoipa/latest)
- [serde](https://docs.rs/serde/latest/serde/) and [tracing](https://docs.rs/tracing/latest/tracing/)
