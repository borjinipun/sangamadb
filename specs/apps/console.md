# App spec: Workbench console (`apps/console`, UI)

Users: principal DBA and on-call SRE. High density, keyboard friendly, same colour tokens as the site.
Data through TanStack Query against `/api`. Routing with React Router.

## Shell
Top bar: tenant name, `DEMO` banner when `tenant.is_demo`, nav (Sandbox, Approvals, Ledger, Billing,
Settings), pending-approval count badge (refresh every 10 s), user menu.
Shortcuts: `g s`, `g a`, `g l`, `g b`; `j`/`k` to move in lists; `?` shows help.
Approve has **no** single-key shortcut.

## `/demo` (public, no login)
Sandbox only, running entirely in the browser from `fixtures/*.json`. No API calls, no model.
Persistent banner "Simulated data". `?agent=AGT-02` preselects. The Worker serves `/demo` and static
files without Access (see deployment).

## `/sandbox`
Left: five agents with price and scope. Right: four-step pipeline:
1. **Trigger:** the event JSON.
2. **Inspection and scrub:** tool name, scrubbed SQL, metrics, "N literals removed".
3. **Diagnosis and script:** root cause, evidence references, script and rollback from `renderAction()`,
   tier badge, checks `[PASS]`/`[GATED]`.
4. **Approval gate:** Approve / Reject. In demo mode label it "Simulate approval"; nothing is sent.
AGT-05 shows an answer with citations instead of steps 3 and 4.

## `/approvals`
Table: risk (tier 1 Low, 2 Medium, 3 High), agent, instance, ticket, age, expiry countdown, approver
slots filled ("1 of 2"). Detail: proposed script and rollback side by side, evidence, who has signed.
Approve opens a confirm step showing instance and full script, then a passkey prompt
(`@simplewebauthn/browser`). Reject requires a reason. Disable Approve, with the reason as text, when
the user's role fills no open slot or the user requested the action.

## `/ledger`
Search and filter (agent, instance, date). Columns: seq, short hash, time, agent, instance, action,
approver, literals removed, fee. "Verify chain" recomputes hashes with `ledgerHash()` and shows the
first broken seq. "Export JSON". Roles: auditor, admin, senior_dba.

## `/billing`
Month picker. Cards: verified outcomes, SLA compliance (computed from AGT-01 `secondsToPost`; show
"No data" when empty), security events, invoice total, estimate vs hourly cost. Itemised table:
platform fee + outcomes by agent with evidence link. Voided lines shown struck through with reason.

## `/settings` (admin)
Members and roles, my passkeys, instances, connectors (register fingerprint, revoke), webhook sources
(secret shown once), model provider.

## States
Every page has loading, empty, error and forbidden states.
