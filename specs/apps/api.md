# App spec: Control-plane API (`apps/console/src/worker`)

Hono. Dispatch by hostname first; a route must 404 on the wrong hostname. Locally, one host serves all
and `ENVIRONMENT=local` selects the behaviour by path prefix.

## Authentication
| Surface | Check |
|---|---|
| app: `/api/*` | Verify `Cf-Access-Jwt-Assertion` with `jose` against `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`, checking issuer and `ACCESS_AUD`. Then find the membership by email. No membership: 403 |
| hooks: `/hooks/:integrationId` | `X-Sangama-Timestamp`, `X-Sangama-Signature` = hex HMAC-SHA256(`timestamp.rawBody`). Reject skew > 300 s. Constant-time compare |
| edge: `/connector/*` | `request.cf.tlsClientAuth`: `certPresented="1"`, `certVerified="SUCCESS"`, `certRevoked="0"`, and `certFingerprintSHA256` matches a non-revoked `connectors` row, which gives the tenant |

Local only: header `X-Dev-User: email` replaces Access. The code path must throw if `ENVIRONMENT`
is not `local`, and a test must prove it.

Some alert tools cannot sign with HMAC. Do not weaken the check for them; they go through a small
signing relay (later work in the connector).

## Endpoints (app)
| Method and path | Roles | Notes |
|---|---|---|
| GET `/api/me` | any | user, role, tenant |
| GET `/api/runs`, `/api/runs/:id` | any | |
| POST `/api/runs` | dba+ | manual trigger |
| GET `/api/actions?status=pending` | any | with slot state |
| POST `/api/actions/:id/challenge` | approver | returns WebAuthn options |
| POST `/api/actions/:id/decision` | approver | `{decision, reason?, assertion}` |
| POST `/api/runs/:id/confirm` | dba+ | confirm or dispute an RCA or gate block |
| GET `/api/ledger`, `/api/ledger/export` | auditor, admin, senior_dba | cursor paging |
| GET `/api/billing?period=YYYY-MM` | admin, auditor | |
| POST `/api/outcomes/:id/void` | admin | needs reason; writes ledger event |
| `/api/passkeys/*` | any | register, list, delete own |
| `/api/admin/*` | admin | members, instances, connectors, integrations |
| POST `/api/documents` | admin, senior_dba | R4, runbook upload |
| POST `/api/assistant` | dba+ | R4, AGT-05 |

## Endpoints (hooks and edge)
- `POST /hooks/:id`: `webhookEventSchema` → dedup → create run and start workflow → 202.
- `GET /connector/jobs`: lease up to 5 queued jobs for 60 s.
- `POST /connector/jobs/:id/result`: `evidenceSchema` → run `findPii` on every string (SQL with
  `isSql: true`) → on any finding: drop the payload, write a `security_event` ledger entry holding only
  finding types, fail the run, return 422.
- `POST /connector/lint`: CI gate verdict from `Sangama.Lint` (rule ids and line numbers, no SQL).
- `GET /connector/ledger-head`: latest seq and hash, stored by the connector as an outside witness.

## Conventions
Errors: `{ "error": { "code": "snake_case", "message": "..." } }` with 400, 401, 403, 404, 409, 422,
429. State changes need `Content-Type: application/json` and an `Origin` equal to `APP_ORIGIN`.
Never log bodies, tokens or secrets.

## Tenant isolation test (required)
For every endpoint that takes an id, a test calls it as tenant B with tenant A's id and expects 404.
