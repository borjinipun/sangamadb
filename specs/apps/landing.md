# App spec: Landing site (`apps/site`)

Goal: one public site that presents all services to a buyer (VP Infrastructure, Head of DBA, CISO)
and turns interest into a booked 48-hour sandbox audit.

## Routes
| Route | Content |
|---|---|
| `GET /` | Home |
| `GET /services` | All five services with category filter |
| `GET /services/:slug` | One page per service |
| `GET /security` | Guardrails and architecture for InfoSec |
| `GET /pricing` | Three tiers and the ROI calculator |
| `GET /audit` | Sandbox audit request form |
| `GET /privacy`, `GET /terms` | Placeholders marked "Draft, pending legal review" |
| `POST /api/leads` | Form submission |
| `/robots.txt`, `/sitemap.xml`, 404 | |

Service content lives in one typed array, `src/content/services.ts`, used by home, list and detail.
Slugs: `incident-triage`, `query-tuning`, `access-provisioning`, `release-gate`, `knowledge-assistant`.

The workbench and demo ship in R2. While `APP_URL` is empty, hide every "Open workbench", "See the live
demo" and "Try the demo" link, so the R1 site has no dead links. Test both cases.

## Design
Tokens (Tailwind `@theme`): canvas `#070B14`, surface `#0F172A`, safe `#10B981`, gate `#F59E0B`,
blocked `#F43F5E`. Colour is never the only signal; always add a label or icon.
Headings: a clean sans (self-hosted Inter). Code and numbers: JetBrains Mono, tabular figures.
Editorial and calm: generous spacing, thin rules, no stock imagery, no gradient blobs.
Must work at 360 px width, keyboard only, WCAG 2.2 AA contrast. Lighthouse 90+ on all four scores.
Pages must be readable with JavaScript off; scripts only enhance the filter, calculator and SOW.

## Home page, top to bottom
1. **Nav:** "SangamaDB AI" + `RaaS` badge, Services, Security, Pricing, "Open workbench" (`APP_URL`),
   primary button "Book 48-hr sandbox audit".
2. **Hero:** pill "Designed for regulated Microsoft SQL Server estates".
   H1: "Pay for database outcomes, not DBA hours."
   Sub: "Five AI agents diagnose incidents, tune queries, provision access and gate releases.
   Your people approve every production change."
   Buttons: "See the live demo" (`APP_URL/demo`), "Book 48-hr sandbox audit".
3. **Three proof cards**, each with the small label "Design target":
   "≤ 3 min: root-cause note after an alert (P95)" · "No row data: only scrubbed metadata leaves your
   network" · "100%: production writes need human sign-off".
4. **How it works:** Alert → Read-only inspection → Scrubbed in your network → Diagnosis and script →
   Human approval → Recorded in the audit ledger.
5. **Services:** five cards: code, category, outcome price, triggers, connectors, guardrail, link.
6. **Guardrails:** three columns: read-only vs gated writes; integrations; before/after scrub example
   `WHERE SSN = '991-00-4412'` → `WHERE SSN = @p1` (made-up value).
7. **Pricing teaser** and link to the calculator.
8. **Closing call to action** and footer (privacy, terms, contact).

## Service cards
| Code | Name | Price | Triggers | Guardrail |
|---|---|---|---|---|
| AGT-01 | Incident Triage and RCA | $145 per verified RCA | Dynatrace, Splunk, SolarWinds alerts | Read-only; ending a session needs two approvers |
| AGT-02 | Query and Index Tuning | $320 per clone-verified optimisation | Query Store scans, plan regressions | Tested on a clone first; rollback attached |
| AGT-03 | Access Provisioning | $45 per least-privilege ticket | ServiceNow requests | No `db_owner`/`sysadmin`; two approvers; auto expiry |
| AGT-04 | Release Gate and Runbooks | $85 per safe execution | CI pipelines, space and service alerts | Blocks destructive migrations; runbooks gated |
| AGT-05 | Knowledge Assistant | Included | Engineer questions | Cites internal runbooks; executes nothing |

Each detail page: problem, what it reads, workflow steps, what needs approval, how the outcome is
verified and billed (from `specs/agents/`), and a "Try the demo" link.

## Pricing page
| Tier | Estate | Price |
|---|---|---|
| 48-Hour Sandbox Diagnostic | 1–5 non-production instances | $0 |
| Core Operations | 10–75 instances | Platform fee (quoted) + outcome prices |
| Enterprise Regulated | 75+ instances | Annual outcome retainer + gainshare (quoted) |

Enterprise SLA figures (<3 min P1 RCA, ≥40% less CPU wait, audit readiness) are listed as
"contract targets, agreed after the diagnostic".

## ROI calculator
Four sliders from `ROI_LIMITS`, maths only from `computeRoi()`. Show: current annual cost, outcome
fees, your team's review time, net savings, hours reclaimed. Show negative savings in plain words:
"At these inputs, outcome pricing costs more than your current operation." Below the result, list every
value in `ROI_ASSUMPTIONS` under "Assumptions" and label the output "Estimate, not a quote".

## SOW generator
A dialog built in the browser from the slider values: parties (blank), scope (instances, five
services), outcome units and prices, verification rules, assumptions, security controls from
`specs/03-security.md` described as design commitments, exclusions, signature blanks.
First line: "DRAFT for discussion. Not an offer until signed." Buttons: Copy, Download `.md`.

## Lead form and `POST /api/leads`
Fields: `leadSchema`. Include Cloudflare Turnstile and an unticked consent box linking to `/privacy`.
Server: check body size ≤ 10 KB → parse → verify Turnstile with the secret `TURNSTILE_SECRET` →
rate limit 5 per hour per IP (Workers rate limiting or WAF rule) → insert into `leads` → 201.
Never log the body. Optional notification: `send_email` binding to a verified address, after the insert;
failure must not fail the request.

## Claims policy (required)
Do not publish: "SOC 2 Type II", "PCI-DSS ready/certified", "-78% MTTR", "99.94%", "0 PII" as a
verified fact, customer logos or testimonials. Use "designed to support … controls". A test must fail
if the rendered pages contain `SOC 2 TYPE II`, `-78%` or `99.94`.

## Security headers
CSP (self, plus `challenges.cloudflare.com` for Turnstile), HSTS, `X-Content-Type-Options`,
`Referrer-Policy`, `frame-ancestors 'none'`.

## Acceptance
All routes return 200 (404 for unknown slug); form rejects missing consent and bad Turnstile;
calculator matches the contracts test values; claims test passes.
