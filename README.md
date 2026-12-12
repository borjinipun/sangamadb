# SangamaDB AI: build specification pack

## What is here
| Path | What it is |
|---|---|
| `AGENTS.md`, `opencode.json`, `.opencode/commands/` | OpenCode setup, picked up automatically |
| `specs/00-overview.md` | Scope, releases and decisions. **Read this first.** |
| `specs/01-architecture.md` | Cloudflare design and repository layout |
| `specs/apps/` | One spec per application: landing site, console, API, connector |
| `specs/agents/` | One spec per agent (AGT-01 to AGT-05) |
| `specs/02-orchestration.md`, `03-security.md`, `04-testing.md`, `05-deployment.md` | Cross-cutting rules |
| `tasks/` | Ordered, small work items |
| `packages/contracts/` | Working shared code (approval rules, SQL templates, billing, ROI), with tests |
| `migrations/`, `fixtures/` | Database schema and five demo scenarios |
| `reference/` | Your five original documents |

## How to use it with OpenCode
1. Unzip into an empty folder, then `git init && git add -A && git commit -m specs`.
2. `corepack enable && pnpm install && pnpm --filter @sangama/contracts test` (13 tests should pass).
3. Start `opencode` and run `/task T001`. One task per session, then `/review`, then commit.
4. Start a new session for each task. Smaller context gives open models better results.
5. Use your strongest model for tasks marked **[careful]** and review those yourself.

Phase 1 alone gets the landing site live.
