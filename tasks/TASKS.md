# Build tasks
Do them in order, one per session. "Done when" always includes `pnpm verify` unless stated.
**[careful]** = use your best model and review the diff yourself.

## Phase 1: Landing site (R1)
- [ ] **T001** Workspace check. Needs: none. Read: `01-architecture.md`. Create: `tsconfig.base.json`, `.github/workflows/ci.yml`. Done when: `pnpm install && pnpm verify` passes.
- [ ] **T002** Site skeleton: Hono JSX layout, nav, footer, tokens, security headers, 404. Needs: T001. Read: `apps/landing.md` (Design, Routes, Security headers). Create: `apps/site/**`. Done when: `/` and a 404 are tested.
- [ ] **T003** Service content and pages: `/`, `/services`, `/services/:slug`. Needs: T002. Read: `apps/landing.md`, `agents/*`. Done when: tests for five slugs and the claims test pass.
- [ ] **T004** `/security`, `/pricing`, `/privacy`, `/terms`, sitemap, robots. Needs: T003.
- [ ] **T005** ROI calculator and SOW dialog. Needs: T004. Read: `apps/landing.md`, `packages/contracts/src/roi.ts`. Done when: tests assert the same numbers as the contracts snapshot.
- [ ] **T006** Lead form and `/api/leads`. Needs: T004. Read: `apps/landing.md`, `migrations/site`. Done when: tests cover consent, Turnstile failure, oversize body, success.
- [ ] **T007** Accessibility and 360 px pass with Playwright screenshots. Needs: T005, T006.
- [ ] **T008** Deploy (only when the owner asks). Read: `05-deployment.md`.

## Phase 2: Console (R2)
- [ ] **T101** Console skeleton: Vite + React + Worker, hostname dispatch. Read: `01-architecture.md`, `apps/api.md`.
- [ ] **T102** Public `/demo` sandbox from fixtures. Read: `apps/console.md`. (Gives the site's demo link a target.)
- [ ] **T103** [careful] Access auth, dev bypass, roles, tenant scoping. Read: `apps/api.md`, `03-security.md`.
- [ ] **T104** [careful] Ledger append, verify, export. Read: `02-orchestration.md`. Done when: 20 parallel appends give an unbroken chain.
- [ ] **T105** Events, dedup, `/hooks`, HMAC.
- [ ] **T106** [careful] `AgentRunWorkflow` with fixture provider, demo tenant.
- [ ] **T107** [careful] Passkeys, challenge, decision endpoints. Read: `02-orchestration.md`, `contracts/risk.ts`.
- [ ] **T108** Approvals UI. **T109** Ledger UI. **T110** Outcomes and billing UI. **T111** Settings UI.
- [ ] **T112** Tenant isolation tests for every endpoint. Read: `apps/api.md`.
- [ ] **T113** Cron: expiry and checkpoints.

## Phase 3: Connector read-only (R3)
Needs the .NET 10 SDK. Done when: `dotnet test connector`.
- [ ] **T201** Solution and CI. **T202** [careful] Scrubber with canary corpus. **T203** Lint rules and CLI.
- [ ] **T204** Tool catalog and SQL scripts, tested on a SQL Server container.
- [ ] **T205** mTLS polling client; `/connector/*` endpoints and PII guard. [careful]
- [ ] **T206** LLM providers. **T207** AGT-01 end to end. **T208** ServiceNow posting. **T209** AGT-04 gate.

## Phase 4: Tuning and knowledge (R4)
- [ ] **T301** Clone benchmark. **T302** AGT-02. **T303** Document upload and search. **T304** AGT-05.

## Phase 5: Gated execution (R5). Start only after an external security review.
- [ ] **T401** [careful] C# template parity. **T402** [careful] Approval verification in connector.
- [ ] **T403** [careful] Vault JIT and executor. **T404** AGT-04 runbooks. **T405** [careful] AGT-03 and revocation. **T406** KILL and index execution.
