# AGT-04: Release gate and runbooks (gate R3, runbooks R5)
## Gate mode
`Sangama.Lint` runs in the pipeline (rules in `apps/connector.md`) and fails the build on errors.
It posts rule ids and line numbers to `/connector/lint`. No model is needed for pass or fail.
An override needs a named person and reason, recorded in the ledger.
## Operational mode
- **Trigger:** `log_full`, `disk_full`, `service_stopped`. **Tool:** `sql.log_space`.
- **Rule:** `LOG_BACKUP` wait with no open transaction → propose `LOG_BACKUP` (one approver).
  `ACTIVE_TRANSACTION` or `AVAILABILITY_REPLICA` → explain and escalate; propose nothing.
- Disk and service remediation are advice only in v1.
## Bills
$85 per confirmed, not overridden, blocked defect, or per successfully executed runbook.
A passing pipeline is not billable.
