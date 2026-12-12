# AGT-01: Incident triage and root cause (R3)
- **Trigger:** webhook types `high_cpu`, `blocking`, `deadlock`, `tempdb`, `job_failed`.
- **Tools:** `sql.blocking_tree`, `sql.wait_stats`, `sql.job_history`, `sql.error_log_codes`.
- **Deterministic first:** code builds the blocking tree and picks the head blocker (blocks others, is
  not blocked; handle cycles and sleeping sessions with open transactions). The model explains; it does
  not pick the SPID.
- **Model input:** tree, top waits, scrubbed statements, recent failed jobs. R4 adds similar post-mortems.
- **Output:** `analysisSchema`; each claim cites an `evidenceRefs` key. Missing evidence: not conclusive.
- **Action:** optional `KILL_SESSION` (dual approval, R5; before R5 show the script as advice) with a
  blast-radius note: blocked session count and transaction age.
- **SLA:** note posted in ≤ 180 s (P95). Measure `secondsToPost` from webhook receipt.
- **Bills:** $145 when posted within SLA and a DBA confirms the cause.
- **Tests:** chain, cycle, sleeping head blocker, no blocker, model returns invalid JSON.
