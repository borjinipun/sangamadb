# 01. Architecture on Cloudflare

```text
 Visitors ──> sangama-site Worker  (example.com)      static assets + SSR pages + /api/leads ──> D1 site

 Users ──Cloudflare Access (SSO + MFA)──> sangama-console Worker  (app.example.com)
 Alert tools ──HMAC──────────────────────>   same Worker           (hooks.example.com)
 Connector ──mTLS, outbound only─────────>   same Worker           (edge.example.com)
                                              ├─ D1 console      (state, ledger, search index)
                                              ├─ Workflows       (one instance per agent run)
                                              ├─ R2              (documents, exports, ledger checkpoints)
                                              ├─ Vectorize       (AGT-05, R4)
                                              ├─ Workers AI or a private OpenAI-compatible endpoint
                                              └─ Cron            (expiry, revocation, checkpoints)

 CUSTOMER NETWORK:  SQL Server <── Connector (.NET) ──> Vault. No inbound ports.
```

## Choices
| Need | Choice | Reason |
|---|---|---|
| Hosting | Workers with static assets | One deploy for pages and API |
| Landing pages | Hono JSX rendered in the Worker | Real HTML for search engines, no extra framework |
| Console | React SPA via the Cloudflare Vite plugin | Interactive, high-density UI |
| Long-running runs with human waits | Workflows with `waitForEvent` | Survives restarts, no polling loop |
| Database | D1, plain SQL | Small data, simple for review |
| Connector transport | HTTPS polling with client certificate | Simple and outbound only |
| Plan | Site can start on Free. Console needs Workers Paid (USD 5/month minimum) | Free allows 10 ms CPU per request |

## Repository layout
```text
apps/site/     src/{index.tsx,layout.tsx,pages/,client/,content/}  public/  wrangler.jsonc
apps/console/  src/worker/{index.ts,routes/,workflows/,agents/,lib/}  src/ui/{pages/,components/}  wrangler.jsonc
packages/contracts/   (done)
connector/     src/{Sangama.Connector,Sangama.Scrubber,Sangama.Lint}  tests/
```

## wrangler.jsonc: site
```jsonc
{
  "name": "sangama-site",
  "main": "src/index.tsx",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "directory": "./public", "binding": "ASSETS" },
  "d1_databases": [{ "binding": "DB", "database_name": "sangama-site", "database_id": "<from d1 create>",
                     "migrations_dir": "../../migrations/site" }],
  "vars": { "APP_URL": "https://app.example.com", "TURNSTILE_SITE_KEY": "<public key>" },
  "observability": { "enabled": true }
}
```
The site's `tsconfig.json` needs `"jsx": "react-jsx"` and `"jsxImportSource": "hono/jsx"`, otherwise
JSX fails at runtime. Client scripts are built into `public/` by a small Vite build.

## wrangler.jsonc: console
```jsonc
{
  "name": "sangama-console",
  "main": "src/worker/index.ts",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "workers_dev": false,        // otherwise Access can be bypassed
  "preview_urls": false,
  "assets": { "not_found_handling": "single-page-application", "run_worker_first": true, "binding": "ASSETS" },
  "d1_databases": [{ "binding": "DB", "database_name": "sangama-console", "database_id": "<id>",
                     "migrations_dir": "../../migrations/console" }],
  "r2_buckets": [{ "binding": "FILES", "bucket_name": "sangama-files" }],
  "workflows": [{ "name": "agent-run", "binding": "AGENT_RUN", "class_name": "AgentRunWorkflow" }],
  "ai": { "binding": "AI" },
  "triggers": { "crons": ["*/5 * * * *"] },
  "vars": { "ENVIRONMENT": "local", "LLM_PROVIDER": "fixture", "LLM_MODEL": "",
            "ACCESS_TEAM_DOMAIN": "", "ACCESS_AUD": "", "RP_ID": "localhost",
            "APP_ORIGIN": "http://localhost:5173" },
  "observability": { "enabled": true }
}
```
Secret: `DATA_KEY` (32 random bytes, base64). Add Vectorize in R4.

## Model access
`LlmProvider.complete({system, user}) -> string` with three implementations:
- `fixture`: returns the stored demo analysis. Default for local, tests and the sandbox.
- `workers-ai`: `env.AI.run(env.LLM_MODEL, ...)`. Pick a current reasoning model from the Workers AI
  catalog and set it in `LLM_MODEL`; do not hard-code a model id.
- `openai-compatible`: customer's private endpoint, URL and key from `integrations`.

Do not rely on provider JSON mode. Ask for JSON, parse with `analysisSchema`, retry once with the
validation error, then mark the run `INCONCLUSIVE`. If AI Gateway is added, turn prompt logging off.

This is the model the **product** calls. It is separate from the open models you use in OpenCode.
