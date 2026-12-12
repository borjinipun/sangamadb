# SangamaDB AI: rules for coding agents

Operations platform for Microsoft SQL Server. Five agents diagnose and propose; humans approve;
a customer-hosted connector executes. Specs are in `specs/`, work items in `tasks/`.

## Layout
- `apps/site`: public landing site (Cloudflare Worker, Hono JSX, static assets)
- `apps/console`: React workbench + control-plane API (one Cloudflare Worker)
- `packages/contracts`: shared rules and types. **Already written and tested. Use it, don't copy it.**
- `connector`: .NET 10 service that runs inside the customer network
- `migrations`, `fixtures`: database schema and demo scenarios
- `reference`: the original product documents. `specs/` wins where they differ.

## Pinned versions (do not upgrade)
Node 22, pnpm 10, TypeScript 5.9.3, Wrangler 4, Hono 4.13.24, Zod 4.6.7, React 19, React Router 7,
Vite 7.3.8, @cloudflare/vite-plugin 1.72.1, Vitest 4.1.12, @cloudflare/vitest-plugin 1.11.3,
Tailwind 4, @simplewebauthn/* 13, jose 6, TanStack Query 5, .NET 10.
Newer majors of several of these exist. Do not use them. When unsure of an API, read the type
definitions in `node_modules` instead of guessing.

Common mistakes to avoid:
- Use `wrangler.jsonc`, not `wrangler.toml`. Use Workers static assets, not Cloudflare Pages.
- Tests use `@cloudflare/vitest-plugin` (`cloudflareTest()`), NOT `@cloudflare/vitest-pool-workers`.
- Tailwind 4 is configured in CSS (`@import "tailwindcss"; @theme {...}`), no `tailwind.config.js`.
- Zod 4: `z.strictObject`, `z.email()`, `z.iso.datetime()`.

## Hard rules (never break, even to make a test pass)
1. No raw SQL literals, row data or credentials ever reach the cloud, a log line or a model prompt.
2. A model never writes SQL that gets executed. Executable T-SQL comes only from `renderAction()`.
3. No state change on a customer database without approvals that satisfy `evaluateApprovals()`.
4. Every D1 query on tenant data filters by `tenant_id` taken from the session, never from input.
5. Use bound parameters in D1 (`.bind()`). No string-built SQL in the cloud.
6. The ledger is append-only. Never add UPDATE or DELETE on `ledger_events`.
7. Validate every request body with Zod before use.
8. Money is integer cents. Times are UTC ISO-8601.
9. Demo data is always labelled "Simulated". Never present it as a customer result.
10. No marketing claim of certification, uptime or measured improvement (see `specs/apps/landing.md`).
11. Do not deploy, create cloud resources or set secrets unless the person asks.

## Commands
`pnpm install`, `pnpm verify` (typecheck + test + build), `dotnet test connector`

## Style
Small files, named exports, no `any`, no new dependency without saying why.
One task per change. Report failing commands honestly.
