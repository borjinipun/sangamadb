# 05. Deploying to Cloudflare

Dashboard names change; check Cloudflare's current documentation as you go.

## Landing site (R1)
1. Add your domain to Cloudflare.
2. `npx wrangler login`
3. `npx wrangler d1 create sangama-site` and put the id in `apps/site/wrangler.jsonc`.
4. `npx wrangler d1 migrations apply sangama-site --remote`
5. Create a Turnstile widget; put the site key in `vars`, then
   `npx wrangler secret put TURNSTILE_SECRET`.
6. `npx wrangler deploy` from `apps/site`.
7. Add the custom domain to the Worker. Add a rate limiting rule for `/api/leads`.
8. Check: all pages, a test lead appears with
   `npx wrangler d1 execute sangama-site --remote --command "select created_at, company from leads"`.

## Console (R2)
1. Move to Workers Paid.
2. Create D1 (decide `--jurisdiction` now; it cannot be changed later) and R2 bucket `sangama-files`;
   add a bucket lock rule for the `checkpoints/` prefix.
3. `npx wrangler secret put DATA_KEY` (`openssl rand -base64 32`).
4. Set `ENVIRONMENT=production`, `RP_ID`, `APP_ORIGIN`, Access values, `LLM_PROVIDER`.
5. Apply migrations, deploy, attach `app.`, `hooks.` and `edge.` hostnames.
6. Cloudflare Access: application for `app.example.com` with your identity provider and MFA required.
   Add bypass applications only for `/demo` and `/assets/*`.
7. Seed the first tenant and admin with a SQL file kept out of git.
8. Check: `/api/me` without Access returns 401; `workers.dev` URL is off.

## Connector edge (R3)
1. SSL/TLS → Client Certificates: create a certificate per connector with the Cloudflare-managed CA and
   enable mTLS for `edge.example.com`.
2. WAF rule: block on `edge.example.com` when the client certificate is not verified or is revoked.
3. Register the certificate fingerprint in Settings → Connectors.

## Environments and rollback
Use `env.staging` in wrangler config with its own D1 and R2. Roll back code with
`npx wrangler rollback`. Migrations are forward-only: add a new file.
