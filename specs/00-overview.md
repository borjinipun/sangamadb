# 00. Overview, scope and decisions

## Applications
| App | Runs on | Spec |
|---|---|---|
| Landing site (all services, ROI calculator, SOW, lead form) | Cloudflare | `apps/landing.md` |
| Workbench console (sandbox, approvals, ledger, billing) | Cloudflare | `apps/console.md` |
| Control-plane API and agent orchestration | Cloudflare (same Worker as console) | `apps/api.md`, `02-orchestration.md` |
| Connector (SQL Server access, scrubbing, execution, CI linter) | **Customer network**, never Cloudflare | `apps/connector.md` |
| Five agents | Control plane + connector tools | `agents/` |

## Releases
| Release | Contents | Touches customer data? |
|---|---|---|
| R1 | Landing site live | No (lead form only) |
| R2 | Console with simulated sandbox, auth, approvals, ledger, billing | No |
| R3 | Connector read-only, AGT-01, AGT-04 CI linter | Metadata only |
| R4 | AGT-02, AGT-05 | Metadata, internal documents |
| R5 | AGT-03 and gated execution | Writes, after dual approval |

Execution is last on purpose. Do not pull it forward.

## Out of scope for v1
- Dedicated customer VPC and air-gapped deployment of the control plane. Both are in the source
  documents, but a Cloudflare-hosted control plane cannot provide them. Keep business rules free of
  Cloudflare APIs (`packages/contracts`) so a port stays possible.
- CyberArk, Entra ID principals (`FROM EXTERNAL PROVIDER`), Jira, Teams/Slack bots, service restart.
- A full MCP server in the connector. v1 uses a fixed, MCP-style named tool catalog over job polling.

## Decisions (change here first, then in code)
| # | Topic | Source documents say | Spec uses |
|---|---|---|---|
| D1 | `KILL <SPID>` | AGT-01: one-click DBA. Risk matrix: dual control | **Dual control** |
| D2 | Production index change | AGT-02: Lead DBA. Risk matrix: dual control | **Dual control** |
| D3 | Time-bound read grant | AGT-03: dual. Tier 2 row: single DBA | **Dual control** |
| D4 | "0 bytes PII" | Presented as verified | "No row data or literal values sent". Names and identifiers can still be personal data |
| D5 | Certifications and metrics on the site | SOC 2 / PCI "ready", -78% MTTR, 99.94% | Shown only as design goals until measured or audited |
| D6 | Who writes executable SQL | AI generates scripts | Fixed templates; the model chooses parameters |
| D7 | Query rewrites | Part of the AGT-02 package | Advice text only, never executed by the platform |
| D8 | Platform base fee and hour estimates | Not specified | Placeholders in `packages/contracts/src/roi.ts` |
| D9 | When an outcome bills | Partly specified | `isBillable()` in `billing.ts` |

## Open items for the owner
- Confirm D1, D8 and D9 before launch.
- Data residency: at the time of writing, D1 databases can be restricted to `eu` or `fedramp` only.
  There is no India option. Check this against RBI obligations before selling the hosted control plane
  to an Indian regulated bank, and re-check Cloudflare's current documentation.
- Legal review of the privacy notice (India DPDP Act, GDPR), terms and SOW wording.
- Product name and domain. Specs use `example.com`.
