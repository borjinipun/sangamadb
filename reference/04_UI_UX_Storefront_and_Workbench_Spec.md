# 04. User Interface (UI) & User Experience (UX) Specifications
**Platform:** SangamaDB AI — "Sangama-Style" Storefront & Enterprise Client Workbench

---

## 1. Design Philosophy & Visual Language
The user interface bridges two distinct enterprise personas within a unified application:
1. **The Executive Buyer (VP Infrastructure, Head of DBA, CISO):** Served by a clean, authoritative, editorial **"Sangama-Style" Storefront** that communicates architectural rigor, regulatory trust, and transparent outcome-based ROI.
2. **The Operational Practitioner (Principal DBA, On-Call SRE):** Served by a high-density, keyboard-friendly **Client Control Plane & Agent Workbench** engineered for rapid triage, script inspection, and cryptographic HITL sign-off.

### 1.1 Safety-First Color Semantics
* **Deep Slate / Navy Surfaces (`#070B14` / `#0F172A`):** Primary operational canvas reducing eye strain during 24/7 incident response.
* **Emerald / Teal (`#10B981`):** Indicates **Read-Only Diagnostic State** (`VIEW SERVER STATE`), **0-Byte PII Verification**, and approved outcomes.
* **Amber / Gold (`#F59E0B`):** Indicates **Pending Human-in-the-Loop (HITL) Gate** requiring explicit DBA authorization before state mutation.
* **Crimson / Rose (`#F43F5E`):** Indicates **Blocked Destructive Action** (e.g., missing `WHERE` clause), policy rejection, or P1 outage alert.
* **Typography:** High-legibility sans-serif headings paired with tabular monospace fonts (`JetBrains Mono` / `Fira Code`) for SPIDs, wait stats, T-SQL diffs, and SHA-256 audit digests.

---

## 2. Module A: Public "Sangama-Style" Storefront & Landing Page

### 2.1 Top Navigation Bar
* Brand mark (`SangamaDB AI` with `RaaS` version badge).
* Dual-mode workspace switcher pill toggling seamlessly between **Storefront & Work Statements** and **Live Agent Workbench** (with live badge count of pending HITL approvals).
* Primary conversion CTA: **Book 48-Hr Sandbox Audit**.

### 2.2 Above-the-Fold Hero & Live Telemetry Proof Strip
* **Compliance Trust Pill:** `SOC 2 TYPE II / PCI-DSS READY | Built for Regulated Banking & Enterprise MS SQL Estates`.
* **Value Proposition Headline:** Positions autonomous DBMS operations around verified outcomes rather than billable hours, highlighting Zero-PII diagnostics, MCP integration, and HITL write gating.
* **Dual CTAs:** *Launch Live Agent Sandbox* (enters interactive Workbench) and *Book 48-Hr Free Sandbox Audit* (opens diagnostic intake flow).
* **Telemetry Proof Cards:**
  * `-78% MTTR` (Mean Time to Root Cause & Fix)
  * `0 PII Rows` (AST Parameterized Metadata Airgap)
  * `100% HITL` (Cryptographically Gated DDL/DML)

### 2.3 Interactive 5-Service Work Statement Explorer
* Filterable catalog covering **AGT-01 through AGT-05**.
* Each service card displays:
  * Agent Code, Domain Category, and Outcome Unit Price.
  * Trigger Events (e.g., Dynatrace High CPU, Query Store Scan, ServiceNow RITM).
  * Enterprise Connectors (`MS SQL DMVs`, `ServiceNow`, `Ansible`, `Private RAG`).
  * Security Guardrail Summary.
  * Direct **"Simulate in Workbench"** action button that launches that exact agent scenario inside the live execution pipeline.

### 2.4 Regulated Banking Guardrails & Architecture Blueprint
* Three-pillar visual breakdown designed for CISO / InfoSec stakeholders:
  1. *Read-Only Diagnostics vs. Gated Writes* (illustrating `GRANT VIEW SERVER STATE` vs. `DENY SELECT ON SCHEMA::[CustomerPII]`).
  2. *Enterprise Stack & MCP Integration* (MS SQL 2016–2022, ServiceNow/Jira, Dynatrace/Splunk, Ansible/Jenkins).
  3. *Zero-PII Metadata Airgap* (before/after comparison showing raw literal `WHERE SSN = '991-00-4412'` scrubbed to `WHERE SSN = @p1 [0 Bytes PII]`).

### 2.5 Interactive Outcome ROI & Statement-of-Work (SOW) Generator
* **Interactive Sliders:**
  * Managed MS SQL Server Instances (5 to 200)
  * Monthly P1/P2 Database Incidents (5 to 100)
  * Monthly Query Tunings, Access Tickets & Releases (10 to 200)
  * Blended Senior DBA / AMS Hourly Rate ($60/hr to $200/hr)
* **Real-Time Financial Output Card:**
  * Projected Annual Net Savings (`$/yr`)
  * Traditional Hourly Ops Cost vs. SangamaDB Outcome Retainer comparison
  * Senior DBA Hours Reclaimed annually
  * **Generate & Export Custom SOW** modal producing a copy-ready commercial & security Statement of Work.

---

## 3. Module B: Authenticated Client Portal & DBA Operations Workbench

### 3.1 Tab 1: Agent Execution Sandbox
* **Left Sidebar:** Selector list for all 5 autonomous agents (`AGT-01` to `AGT-05`) with unit pricing and scope summaries.
* **Right Execution Pipeline (4-Stage Stepper):**
  1. *Stage 1 — Alert / Trigger Ingestion:* Displays verified webhook payload from Dynatrace, Query Store, ServiceNow, Jenkins, or MS Teams.
  2. *Stage 2 — MCP Read-Only DMV Inspection & Zero-PII AST Scrubber:* Split-pane code view showing the exact DMV query executed alongside the scrubbed JSON metadata payload sent to the LLM, stamped with a `0 PII EXPOSED VERIFIED` badge.
  3. *Stage 3 — AI Root Cause Diagnosis & Generated Script:* Presents the root-cause diagnosis, syntax-highlighted T-SQL/runbook artifact, and automated Critic Linter check badges (`[PASS]` / `[GATED]`).
  4. *Stage 4 — Human-in-the-Loop (HITL) Execution Gate:* Interactive **Approve & Execute via Ansible** and **Reject Script** controls that dynamically record the decision into the Immutable Audit Ledger.

### 3.2 Tab 2: HITL Approval Queue & Immutable SOX Audit Ledger
* **Pending DBA Approval Queue:**
  * Displays all awaiting state-changing actions tagged by Risk Level (`LOW`, `MEDIUM`, `HIGH`), target instance, ticket ID, and `0 PII Verified` status.
  * Side-by-side comparison of **Proposed T-SQL Payload** and **Auto-Generated Rollback Script** with 1-click Approve/Reject actions.
* **Immutable SOX / PCI-DSS Audit Ledger:**
  * Searchable, filterable table displaying SHA-256 Ledger Hash, UTC Timestamp, Agent & Instance, Action Summary, Human Approver, PII Bytes Exposed (`0 Bytes`), and Outcome Fee Billed, plus 1-click **Export JSON** for external auditors.

### 3.3 Tab 3: Outcome SLA & Billing Dashboard
* Executive KPI summary cards: Verified Outcomes (MTD), SLA Compliance Rate (`99.94%`), PII Exposure Incidents (`0`), and Current Outcome Invoice vs. Hourly AMS savings.
* Itemized **Result-as-a-Service Billing Ledger** breaking down base platform fees and metered outcomes across `AGT-01` through `AGT-04`.