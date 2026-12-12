# SangamaDB landing site deploy checklist (R1)

Prepared from `specs/05-deployment.md`. Run these **in order** from `apps/site/`.
Nothing here is executed automatically — you run each step when ready.

## Prerequisites (one-time, your action)
- [ ] Add your domain to Cloudflare (e.g., `example.com`).
- [ ] `npx wrangler login` — authenticate to Cloudflare from your machine.
- [ ] Create the GitHub repo (empty, no README/.gitignore/license) and push:
      `git remote add origin https://github.com/<org>/sangamadb.git`
      `git branch -M main`
      `git push -u origin main`

## Deploy steps
- [ ] `npx wrangler d1 create sangama-site` → copy the returned `database_id`.
- [ ] Edit `apps/site/wrangler.jsonc`: set `d1_databases[0].database_id` to the returned ID.
- [ ] Create a Cloudflare Turnstile widget → copy the site key.
- [ ] Edit `apps/site/wrangler.jsonc` `vars`: set `TURNSTILE_SITE_KEY` to the site key; keep `APP_URL` as your public URL (or empty in R1 to hide demo/workbench links).
- [ ] `npx wrangler secret put TURNSTILE_SECRET` — paste the Turnstile secret (never committed to git).
- [ ] `npx wrangler d1 migrations apply sangama-site --remote` — creates the `leads` table.
- [ ] `npx wrangler deploy` — deploys the Worker + static assets.
- [ ] Add the custom domain to the Worker in Cloudflare dashboard.
- [ ] Add a WAF / rate-limiting rule for `/api/leads` (5 requests per hour per IP).
- [ ] Smoke test: visit all routes (`/`, `/services`, `/security`, `/pricing`, `/privacy`, `/terms`, `/audit`, unknown slug → 404).
- [ ] Submit a test lead; verify it appears:
      `npx wrangler d1 execute sangama-site --remote --command "select created_at, company from leads"`

## Notes
- `database_id` and `TURNSTILE_SECRET` must never be committed to git.
- The in-memory rate limiter in `apps/site/src/lib/leads.ts` resets on deploy; production relies on the Cloudflare WAF/rate-limit rule above.
- `send_email` binding is optional; add it to `wrangler.jsonc` if you want post-insert notification (failure is swallowed, per spec).
- Rollback: `npx wrangler rollback`. Migrations are forward-only (add a new SQL file).

## Staging
A `staging` environment is declared in `wrangler.jsonc` (`env.staging`). It shares the same code but can point to a separate D1 database and its own vars/secrets. Use `wrangler deploy --env staging` to target it.
