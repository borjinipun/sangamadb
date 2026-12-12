# 03. Security requirements

## Boundaries
1. Customer network → cloud: only what the scrubber produced. The cloud checks again with `findPii`
   (a safety net, not a proof).
2. Model output is untrusted. Alert text, object names, ticket text and uploaded runbooks may carry
   instructions (prompt injection). The model has no tools that change anything; its output is data
   validated by schema; executable text comes only from templates.
3. Browser → API: Access, role check, Origin check, Zod.
4. Control plane → connector: the connector re-verifies approvals itself.

## Must have
- Roles enforced server-side on every route; tenant id only from the authenticated identity.
- Integration secrets encrypted with AES-256-GCM (random IV per value) under `DATA_KEY`; never returned
  by the API after creation.
- Render model and ticket text as text, never as HTML.
- Approver cannot approve their own request; two different people for dual control.
- Passkey registration and role changes are ledger events; a new passkey cannot approve until an admin
  activates it in the connector's approver file.
- Fail closed: identity, Vault or scrubber failure stops writes.
- Dependency audit and secret scanning in CI.

## Not claimed
Nothing here makes the product SOC 2, ISO 27001, PCI DSS, GLBA, DORA or RBI compliant. Those need
audits and operating processes. The design supports such controls.

## Needed before real customer data
Independent penetration test, incident response plan, backup and restore drill (D1 Time Travel),
data processing agreement, sub-processor list, retention schedule, residency decision.
