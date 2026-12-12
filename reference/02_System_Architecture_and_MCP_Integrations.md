# 02. End-to-End System Architecture & Enterprise Stack Integrations
**Platform:** SangamaDB AI — Technical Architecture Specification

---

## 1. Hybrid Split-Plane Architecture
To satisfy Tier-1 banking InfoSec and data residency mandates, **SangamaDB AI** decouples AI orchestration from sensitive database infrastructure using a strict **Split-Plane Architecture**:

```text
+-----------------------------------------------------------------------------------+
| CUSTOMER VPC / ON-PREMISES DATA CENTER (Bank Security Perimeter)                  |
|                                                                                   |
|  [MS SQL Server Cluster] <--- (Read-Only: svc_sangama_ro) ---> [Local MCP Server]  |
|  [Clone / Sandbox DB]    <--- (Benchmark Sandbox) --------->       |              |
|  [CyberArk / Vault]      <--- (JIT Ephemeral Tokens) ------>       v              |
|  [Ansible / PowerShell]  <--- (Gated Execution Runner) <---- [Zero-PII Airlock]   |
|  [Dynatrace / Splunk]    ---> (Local Webhook Collector) --->  (SQL AST Scrubber)  |
+--------------------------------------------------------------------|--------------+
                                                                     |
                                     Outbound-Only mTLS 1.3 Tunnel   |
                                     (0 Inbound Firewall Ports Open) |
                                                                     v
+--------------------------------------------------------------------+--------------+
| SANGAMADB AI CONTROL PLANE (Dedicated Single-Tenant VPC or Air-Gapped On-Prem)    |
|                                                                                   |
|  [Event Normalization Bus] ---> [Multi-Agent Supervisor & Specialist Agents]      |
|                                        |                         |                |
|                                        v                         v                |
|                           [Private RAG Vector DB]    [Safety & Syntax Critic]     |
|                                                                  |                |
|                                                                  v                |
|  [Immutable SHA-256 Audit Ledger] <--- [HITL Approval Engine & DBA Workbench]     |
+-----------------------------------------------------------------------------------+
```

### 1.1 Customer-Hosted Data & Execution Plane
* Deployed as a lightweight hardened container/VM footprint inside the client's VPC or on-premises data center.
* Houses the **Local MCP (Model Context Protocol) Gateway**, **Zero-PII Airlock Proxy**, **Read-Only DMV Connectors**, and **Gated Execution Runners** (Ansible / PowerShell JEA).
* Database credentials never leave the client's local secrets manager (CyberArk or HashiCorp Vault).

### 1.2 Control Plane (SaaS, Dedicated VPC, or 100% Air-Gapped)
* Houses the **Multi-Agent Orchestrator**, **HITL Approval Workflow Engine**, **Private RAG Vector Store**, **Storefront & Client Workbench**, and **Cryptographic Audit Ledger**.
* Communicates with the Customer Data Plane exclusively over **outbound-initiated mutual TLS (mTLS 1.3)** tunnels—requiring **zero inbound firewall ports** to be opened by the client.

---

## 2. Core Architectural Subsystems

1. **Event Ingestion & Normalization Bus:**
   * Receives HMAC-SHA256 signed webhooks from observability tools (Dynatrace, Splunk, SolarWinds), ITSM systems (ServiceNow, Jira), and CI/CD pipelines (Jenkins, GitHub Actions, Azure DevOps).
   * Applies a 5-minute deduplication window to prevent alert storms from triggering redundant agent runs.
2. **MCP (Model Context Protocol) Tool Fabric:**
   * Standardized, permission-scoped MCP servers exposing deterministic tools for MS SQL Server DMVs, Query Store, ServiceNow REST APIs, Active Directory/Entra ID, and Ansible Automation Platform.
3. **Zero-PII Airlock & SQL AST Sanitizer:**
   * Deterministic pre-inference proxy that parses T-SQL statements into an Abstract Syntax Tree (AST), replaces all string/numeric/date literals with parameter tokens (`@p1`, `@p2`), and blocks any payload referencing user-table row data.
4. **Multi-Agent Reasoning & Critic Pipeline:**
   * *Supervisor Router Agent:* Classifies triggers and routes context to the appropriate specialist agent (`AGT-01` through `AGT-05`).
   * *5 Specialist Work-Statement Agents:* Domain-tuned reasoning engines bound to strict MCP tool allow-lists.
   * *Safety & Syntax Critic Agent:* Independently audits every generated T-SQL or runbook script against destructive-command blocklists, lock-timeout rules, and rollback completeness before surfacing it for human approval.
5. **Human-in-the-Loop (HITL) Gate & Execution Engine:**
   * Holds all state-changing DDL, DML, permission grants, and service restarts in a cryptographically locked `PENDING_APPROVAL` state until an authorized DBA/manager signs off via SSO + MFA.
6. **Cryptographic Audit & Outcome Ledger:**
   * Append-only event store recording SHA-256 hashes of every diagnostic query, sanitized prompt, AI recommendation, human approver identity, executed script, rollback artifact, and billable outcome unit.

---

## 3. Enterprise Stack Integration Matrix

| Enterprise Layer | Supported Platforms | Protocol & Authentication | Fail-Safe & Circuit-Breaker Behavior |
| :--- | :--- | :--- | :--- |
| **Database Engine** | MS SQL Server 2016–2022, Always On AG, Azure SQL MI | TDS over TLS 1.3 via Local MCP SQL Adapter | Query timeout capped at 5s; `READ UNCOMMITTED` / `NOLOCK` hints on DMVs to prevent observer-effect locking. |
| **ITSM & Ticketing** | ServiceNow ITSM, Jira Service Management | REST API over HTTPS + OAuth 2.0 Client Credentials | Local retry queue with exponential backoff; fallback MS Teams/Slack alert if ITSM API is unreachable. |
| **Monitoring & APM** | Dynatrace, Splunk, SolarWinds DPA, Datadog | Inbound HMAC-SHA256 Webhooks + Read APIs | 5-minute alert deduplication and rate-limiting (<1% SQL CPU overhead cap). |
| **Execution & CI/CD** | Ansible Automation Platform, PowerShell JEA, Jenkins, GitHub Actions | Outbound mTLS Runner + Signed HITL Execution Tokens | Execution halts immediately if target instance health degrades or `LOCK_TIMEOUT` (5000ms) triggers. |
| **Identity & Secrets** | Active Directory (LDAPS), Microsoft Entra ID, CyberArk, HashiCorp Vault | OIDC / SAML 2.0 SSO + Ephemeral JIT Vault Tokens | Default-deny posture: if Vault or IdP is unreachable, all Tier 1–3 write actions are automatically suspended. |

---

## 4. Non-Functional Requirements & Deployment Options

### 4.1 Performance & Availability SLAs
* **Incident Triage Latency:** End-to-end alert ingestion, DMV collection, Zero-PII scrubbing, and ServiceNow RCA posting completed in **≤ 180 seconds** (P95).
* **Private RAG Copilot Latency:** First-token response in **≤ 2.5 seconds**; full cited runbook guidance in **≤ 6 seconds**.
* **Control Plane Availability:** **99.95% uptime SLA**; if network connectivity to the control plane drops, the Customer Data Plane fails safely into passive observation mode with zero impact on production SQL workloads.

### 4.2 Deployment Topologies
1. **Hybrid Enterprise SaaS:** SaaS Control Plane + Customer-Hosted Data Plane container inside client VPC/on-prem.
2. **Dedicated Single-Tenant VPC:** Isolated control and data planes deployed inside the bank's private AWS or Azure tenant.
3. **100% Air-Gapped On-Premises:** Full platform stack—including local open-weights LLM inference and vector database—deployed inside the client's air-gapped data center with zero external internet connectivity.