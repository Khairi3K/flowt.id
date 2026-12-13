# BIZ-1 baseline

Date: 2026-12-14 (Asia/Jakarta). The initial repository was not clean: previous UX-5 screenshots, design evidence, scripts, `src/data/seed/demo-user.ts`, and `tsconfig.json` were already modified/untracked. They are preserved and excluded from BIZ-1 commits unless a later change requires them explicitly.

| Command | Baseline result |
|---|---|
| `pnpm typecheck` | Pass |
| `pnpm lint` | Pass |
| `pnpm test` | Pass, 55 files / 206 tests |
| `pnpm build` | Route generation completed (44 pages), but four static workers printed `PGlite failed to initialize properly`; Next still completed route optimization. Treat as baseline warning to investigate during final build. |
| `pnpm test:e2e` | Fail, 93 passed / 2 failed / 1 skipped. Existing failures: `locale.spec.ts` expected “Top category: Electricity & water” on Weekly Recap; `transactions-accounts.spec.ts` timed out creating an account. Full output was collected before BIZ code changes. |

Baseline E2E starts from the already-modified worktree state because the owner explicitly requested preserving it. No checkout/reset was done.
