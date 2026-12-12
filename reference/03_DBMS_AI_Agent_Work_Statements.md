# 03. Functional Specifications: The 5 Autonomous DBMS AI Agent Work Statements
**Platform:** SangamaDB AI — Agent Workflows, Guardrails & Outcome Metrics

---

## Overview
Each agent operates as a self-contained **Work Statement** with defined trigger events, strictly scoped read-only diagnostic permissions, deterministic safety checks, and verifiable ServiceNow/Jira outcome metrics.

---

## 1. AGT-01: Automated Incident Triage & Root Cause Analysis (AIOps)
* **Category:** AIOps & Rapid Incident Response
* **Trigger Sources:** Real-time webhooks from Dynatrace, Splunk, or SolarWinds (CPU >85%, blocking chains >30s, deadlock spikes, `tempdb` contention, failed SQL Agent jobs).
* **Read-Only Diagnostic Inputs:**
  * Active sessions & requests (`sys.dm_exec_requests`, `sys.dm_exec_sessions`)
  * Wait statistics & lock chains (`sys.dm_os_wait_stats`, `sys.dm_tran_locks`)
  * Sanitized SQL handles & cached plans (`sys.dm_exec_sql_text`, `sys.dm_exec_query_plan`)
  * SQL Server Error Logs & `msdb.dbo.sysjobhistory`
* **Agent Execution Workflow:**
  1. Reconstructs the complete blocking tree to isolate the **Head Blocker SPID**, originating application host, login, and parameterized query hash.
  2. Correlates dominant wait types (e.g., `LCK_M_X`, `PAGEIOLATCH_SH`, `CXPACKET`, `WRITELOG`) against concurrent batch jobs and recent schema deployments.
  3. Queries the Private RAG store for matching historical incident post-mortems.
* **Outputs & Gated Actions:**
  * **Autonomous (Read-Only):** Posts a structured RCA diagnostic summary and head-blocker graph directly into ServiceNow or Jira within 3 minutes.
  * **Gated Write (HITL Required):** If a runaway session is blocking critical core transactions, drafts a targeted `KILL <SPID>` command with blast-radius impact notes for 1-click DBA sign-off.
* **Verifiable Outcome Metric:** Incident triaged with verified root cause and ServiceNow/Jira RCA documentation within SLA.

---

## 2. AGT-02: Intelligent Query & Index Tuning Advisor
* **Category:** Performance Engineering & FinOps
* **Trigger Sources:** Scheduled weekly/nightly Query Store workload scans or real-time plan regression alerts (P95 latency, logical reads, or CPU spikes).
* **Read-Only Diagnostic Inputs:**
  * Query Store runtime stats, wait stats, and forced plan history (`sys.query_store_*`)
  * Missing index DMVs (`sys.dm_db_missing_index_details`, `sys.dm_db_missing_index_groups`)
  * Index usage & physical fragmentation stats (`sys.dm_db_index_usage_stats`)
  * Table, column, and constraint schema metadata
* **Agent Execution Workflow:**
  1. Identifies execution plan anti-patterns: key lookups, non-SARGable predicates (e.g., functions on indexed columns), implicit conversions, parameter sniffing, and memory grant spills.
  2. Consolidates overlapping missing-index recommendations to prevent index bloat and write-amplification degradation.
  3. Generates SARGable T-SQL rewrites and covering index definitions (`WITH (ONLINE = ON, DATA_COMPRESSION = PAGE, MAXDOP = 4)`).
  4. **Mandatory Sandbox Clone Validation:** Applies the candidate index/rewrite to an isolated non-production or masked clone database, replays sanitized query benchmarks, and captures pre/post CPU and logical read deltas.
* **Outputs & Gated Actions:**
  * **Deliverable:** Benchmark-verified DDL/query optimization package paired with an exact `DROP INDEX` / revert rollback script.
  * **Gated Write (HITL Required):** Queued for maintenance-window deployment only upon Lead DBA approval.
* **Verifiable Outcome Metric:** Verified ≥30% reduction in logical reads or query latency in clone benchmark + approved change script.

---

## 3. AGT-03: Self-Service Access & Provisioning Workflows
* **Category:** Identity Governance & Zero-Trust RBAC
* **Trigger Sources:** ServiceNow service catalog request (`RITM`) for database access or break-glass JIT elevation.
* **Read-Only Diagnostic Inputs:**
  * Active Directory / Microsoft Entra ID group memberships
  * Enterprise RBAC policy matrix & Separation-of-Duties (SoD) rules
  * Target database security principals (`sys.database_principals`, `sys.database_role_members`, `sys.database_permissions`)
* **Agent Execution Workflow:**
  1. Parses the natural-language access request and maps it to target schemas/objects.
  2. Validates the user's AD security group, manager approval chain, and SoD policies—automatically rejecting over-privileged requests (such as `db_owner`, `sysadmin`, or unmasked access to `[PII_Vault]` schemas).
  3. Synthesizes minimal, least-privilege T-SQL statements (`CREATE USER ... FROM EXTERNAL PROVIDER`, schema-scoped `GRANT SELECT`, explicit `DENY` on sensitive schemas) with an automated time-to-live (TTL) revocation schedule.
* **Outputs & Gated Actions:**
  * **Gated Write (Dual-Control HITL Required):** Routes the least-privilege T-SQL script and policy compliance check to both the Data Owner and Senior DBA. Executes upon dual sign-off and schedules automatic revocation at TTL expiration.
* **Verifiable Outcome Metric:** Policy-compliant, least-privilege access provisioned and audited with zero manual DBA script authoring.

---

## 4. AGT-04: Automated Runbook Execution & Pre-Deployment Release Gate
* **Category:** DevSecOps & Autonomous Remediation
* **Trigger Sources:**
  * *Operational Mode:* Disk volume, `tempdb` space, transaction log utilization (>80%), or stopped SQL service alerts.
  * *CI/CD Gate Mode:* Pull request or release webhook from Jenkins, GitHub Actions, or Azure DevOps containing SQL migration scripts.
* **Read-Only Diagnostic Inputs:**
  * Log/file space DMVs (`sys.dm_db_log_space_usage`, `sys.dm_db_file_space_usage`), `log_reuse_wait_desc` in `sys.databases`, `DBCC OPENTRAN`, and incoming migration `.sql` artifacts.
* **Agent Execution Workflow:**
  1. **Pre-Deployment AST Safety Linter:** Statically parses every migration script before deployment, blocking:
     * `UPDATE` or `DELETE` statements missing a `WHERE` clause.
     * Unthrottled schema locks (`ALTER TABLE`, offline index rebuilds) lacking `SET LOCK_TIMEOUT 5000` or batching (`TOP (5000)`).
     * `SELECT *`, missing foreign-key indexes, or violations of enterprise object naming standards.
  2. **Operational Remediation:** Diagnoses transaction log reuse blockers (`LOG_BACKUP`, `ACTIVE_TRANSACTION`, `AVAILABILITY_REPLICA`) and prepares the approved Ansible playbook or PowerShell JEA runbook.
* **Outputs & Gated Actions:**
  * **CI/CD Gate:** Automatically passes or blocks the PR/pipeline with line-by-line remediation diffs.
  * **Infrastructure Remediation (HITL Required):** Presents pre-flight validation checks and Ansible/PowerShell execution scripts for 1-click DBA authorization.
* **Verifiable Outcome Metric:** Blocked destructive pre-production SQL defect or safely executed automated runbook remediation.

---

## 5. AGT-05: Natural Language Knowledge & Log Assistant (Private RAG)
* **Category:** On-Call Incident Copilot & Institutional Memory
* **Trigger Sources:** Conversational natural-language query from an on-call engineer via the SangamaDB Web Workbench, Microsoft Teams, or Slack.
* **Read-Only Diagnostic Inputs:**
  * Hybrid vector + keyword index of internal DBA runbooks, past incident post-mortems, CMDB dependency maps, and Always On Availability Group configurations.
  * Live sanitized DMV snapshots from the target SQL Server cluster.
* **Agent Execution Workflow:**
  1. Combines semantic retrieval over internal institutional documentation with live read-only cluster telemetry (e.g., AG `log_send_queue_size`, active backup sessions).
  2. Generates step-by-step troubleshooting guidance grounded strictly in verified internal runbooks, including inline citations to runbook revision numbers and past ticket IDs.
  3. Enforces strict anti-hallucination guardrails—refusing to invent undocumented commands and escalating to Tier-3 engineering when runbook coverage is absent.
* **Outputs & Gated Actions:** Read-only conversational guidance, cited runbook procedures, and copy-safe diagnostic queries (zero write execution).
* **Verifiable Outcome Metric:** Accelerated L1/L2 outage resolution with 100% source-grounded runbook citations.