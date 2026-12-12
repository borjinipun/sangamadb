# 04. Testing

| Layer | Tool | Must cover |
|---|---|---|
| Contracts | Vitest (done) | Extend when rules change |
| Site and API | Vitest with `@cloudflare/vitest-plugin` | Routes, auth, tenant isolation, state machine, ledger races |
| UI | Playwright | Demo walk-through, approval flow with a virtual authenticator |
| Connector | xUnit | Scrubber canary corpus, lint rules, approval verification, template parity |
| Connector integration | SQL Server Developer container | Each tool; `svc_sangama_ro` cannot read user tables |

## Config that is known to work
```js
// vitest.config.mjs
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
export default defineConfig(async () => ({
  plugins: [cloudflareTest({
    wrangler: { configPath: "./wrangler.jsonc" },
    miniflare: { bindings: { TEST_MIGRATIONS: await readD1Migrations("../../migrations/console") } },
  })],
}));
```
```ts
import { env, exports } from "cloudflare:workers";
import { applyD1Migrations } from "cloudflare:test";
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
const res = await exports.default.fetch("http://x/");
```
Bindings that call Cloudflare (AI, Vectorize) are faked behind interfaces in tests.

## CI
`pnpm verify` and `dotnet test connector` on every change. No deploy from CI until the owner asks.
