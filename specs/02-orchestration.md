# 02. Runs, approvals, ledger and billing [careful]

## Workflow `AgentRunWorkflow` (instance id = run id)
1. `collect`: create connector job, state `COLLECTING`.
2. `waitForEvent("evidence-ready", timeout "90 seconds")`. Timeout: `FAILED`.
3. `analyze`: state `ANALYZING`; call the model; validate. Not conclusive: `INCONCLUSIVE`, bill 0.
4. `post-rca`: write the note to ServiceNow (idempotent: search by correlation id before creating).
   ServiceNow down: retry with backoff, then flag in the UI.
5. If there is no proposed action: `SUCCEEDED`.
6. `propose`: validate type and params, `renderAction()`, store hashes, tier and expiry, state
   `PENDING_APPROVAL`. Params that fail validation: `INCONCLUSIVE`.
7. `waitForEvent("approval-decided", timeout "4 hours")`. Timeout: `EXPIRED`.
8. Approved: create `execute` job, `EXECUTING`; `waitForEvent("execution-done", timeout "20 minutes")`.
9. Record the outcome. AGT-01 and AGT-04 gate outcomes need a DBA confirmation, so they are recorded by
   `POST /api/runs/:id/confirm`, after the workflow has ended.

Event type names contain only letters, digits, `-` and `_`. Every step is safe to run twice.
State changes use `canTransition()` and `UPDATE ... WHERE state = ?` to block races.
Demo tenants never create connector jobs; the fixture supplies the evidence.

## Deduplication
Fingerprint = SHA-256 of tenant, instance and type. Skip if an event with the same fingerprint arrived
in the last 300 s (check, then insert; the unique `window_bucket` key stops races).

## Approval signature
Signed payload (canonical JSON): `actionId, decision, expiresAt, nonce, rollbackHash, scriptHash,
target, tenantId`. WebAuthn challenge = SHA-256 of it. Store payload and assertion. After each decision
run `evaluateApprovals()`; when it leaves `pending`, send the workflow event once.

## Ledger
`appendLedger(tenantId, body)`: read the head; `seq+1`; `hash = ledgerHash(prev, body)`; insert.
On a unique-key error, re-read and retry (up to 5).
Body fields: `eventId, type, at, agentId, instance, runId, promptHash, literalsRemoved, scriptHash,
rollbackHash, checks, approverId, assertionId, exitCode, itsmRef, feeCents` (omit what does not apply).
Write an entry for: evidence received, analysis, proposal, each decision, execution, outcome, void,
security event, admin changes.
Every 5 minutes the cron writes each tenant's head to R2 under a bucket lock rule. This and the
connector's copy make rewriting history detectable. The database triggers alone do not.

## Billing
Create an `outcomes` row only when `isBillable(evidence)` is true; amount from `OUTCOME_PRICE_CENTS`.
`run_id` is unique. Corrections are voids, never edits. Demo tenants are never invoiced.

## Cron
Expire overdue actions; requeue expired job leases (never `execute` jobs: mark them failed for a human
to check); create revocation jobs for expired grants; write ledger checkpoints.
