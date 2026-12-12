export interface Service {
  code: string;
  name: string;
  price: string;
  category: string;
  triggers: string;
  guardrail: string;
  slug: string;
  // Detail-page content (from specs/agents/*)
  problem: string;
  reads: string;
  workflow: string[];
  approval: string;
  verified: string;
  billed: string;
}

export const SERVICES: Service[] = [
  {
    code: "AGT-01",
    name: "Incident Triage and RCA",
    price: "$145 per verified RCA",
    category: "Incidents",
    triggers: "Dynatrace, Splunk, SolarWinds alerts",
    guardrail: "Read-only; ending a session needs two approvers",
    slug: "incident-triage",
    problem:
      "Database alerts fire constantly. Triage is manual and slow, and the on-call DBA has to piece together the root cause from scattered logs while the incident clock runs.",
    reads:
      "Error codes, wait stats, blocking tree, job history and top waits — metadata only, no row data leaves your network.",
    workflow: [
      "Alert received (high_cpu, blocking, deadlock, tempdb, job_failed).",
      "Deterministic blocking-tree analysis picks the head blocker; cycles and sleeping sessions handled.",
      "Model explains the root cause; it does not pick the SPID.",
      "Optional KILL_SESSION advice (dual approval) with blast-radius note.",
      "DBA confirms the cause; every action recorded in the audit ledger.",
    ],
    approval: "Read-only by default; ending a session needs two approvers.",
    verified: "Root-cause note posted within 180 s (P95); secondsToPost measured from webhook receipt.",
    billed:
      "$145 when posted within SLA and a DBA confirms the cause.",
  },
  {
    code: "AGT-02",
    name: "Query and Index Tuning",
    price: "$320 per clone-verified optimisation",
    category: "Performance",
    triggers: "Query Store scans, plan regressions",
    guardrail: "Tested on a clone first; rollback attached",
    slug: "query-tuning",
    problem:
      "Query Store scans and plan regressions silently degrade performance, and tuning advice is never proven on a real workload before it touches production.",
    reads:
      "Query Store top regressions, index usage and schema metadata — metadata only.",
    workflow: [
      "Nightly scan or plan_regression trigger.",
      "Detect key lookups, implicit conversions, functions on columns and spills; merge overlapping index suggestions.",
      "Connector applies the index on a clone, replays the query with real parameters that never leave your network.",
      "Returns reads, CPU and duration before and after, then drops the index.",
      "Rollback attached; no clone means advice only, not billable.",
    ],
    approval: "CREATE_INDEX/DROP_INDEX needs dual approval and a maintenance window.",
    verified: "Reads or latency improve at least 30% on the clone.",
    billed: "$320 per clone-verified optimisation.",
  },
  {
    code: "AGT-03",
    name: "Access Provisioning",
    price: "$45 per least-privilege ticket",
    category: "Access",
    triggers: "ServiceNow requests",
    guardrail: "No db_owner/sysadmin; two approvers; auto expiry",
    slug: "access-provisioning",
    problem:
      "ServiceNow access requests are granted by hand, often over-privileged, with no expiry — standing privileges accumulate over time.",
    reads:
      "Group membership, existing roles and permissions via principal_check — metadata only.",
    workflow: [
      "ServiceNow access_request trigger.",
      "Model maps the request text to database and schema, shown to approvers next to the original text.",
      "Policy code (not the model) checks AD groups, max TTL and separation-of-duty pairs.",
      "Rejects db_owner, sysadmin, write permissions and sensitive schemas.",
      "Grant issued; revocation scheduled at TTL and pre-approved as part of the signature.",
    ],
    approval: "Two approvers; no db_owner/sysadmin; auto expiry.",
    verified: "Executed successfully and revocation is scheduled.",
    billed: "$45 per least-privilege ticket.",
  },
  {
    code: "AGT-04",
    name: "Release Gate and Runbooks",
    price: "$85 per safe execution",
    category: "Releases",
    triggers: "CI pipelines, space and service alerts",
    guardrail: "Blocks destructive migrations; runbooks gated",
    slug: "release-gate",
    problem:
      "Destructive migrations slip through CI, and operational fires (log full, disk full, service stopped) need fast, consistent runbooks.",
    reads:
      "CI lint rule IDs and line numbers; sql.log_space for operational triggers — metadata only.",
    workflow: [
      "Pipeline runs Sangama.Lint; rule IDs and line numbers posted to /connector/lint.",
      "Build fails on lint errors; no model needed for pass or fail.",
      "Override needs a named person and reason, recorded in the ledger.",
      "Operational: LOG_BACKUP wait with no open transaction proposes LOG_BACKUP (one approver).",
      "Disk and service remediation are advice only in v1.",
    ],
    approval: "Blocks destructive migrations; runbooks gated; override needs a named person and reason.",
    verified: "Confirmed, not overridden, blocked defect; or a successfully executed runbook.",
    billed:
      "$85 per safe execution; a passing pipeline is not billable.",
  },
  {
    code: "AGT-05",
    name: "Knowledge Assistant",
    price: "Included",
    category: "Knowledge",
    triggers: "Engineer questions",
    guardrail: "Cites internal runbooks; executes nothing",
    slug: "knowledge-assistant",
    problem:
      "Engineers ask how to run runbooks or interpret post-mortems, but answers live in scattered documents and tribal knowledge.",
    reads:
      "Uploaded runbooks and post-mortems (Markdown or text); D1 FTS5 plus Vectorize retrieval, always filtered by tenant.",
    workflow: [
      "Engineer asks a question.",
      "Heading-chunked retrieval ranks the most relevant runbook passages.",
      "Answer uses only retrieved text; every step cites CODE rev N.",
      "Code verifies each citation exists in the retrieved set.",
      "No match: refusal plus Tier-3 escalation recommendation.",
    ],
    approval: "Executes nothing — there is no write path at all.",
    verified: "Citations verified in code; other tenants' documents never returned.",
    billed: "Included; bills nothing.",
  },
]

export function findService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug)
}

export function categories(): string[] {
  return [...new Set(SERVICES.map((s) => s.category))]
}
