// SangamaDB AI — SOW generator (client-side, built from slider values)
// Reads the ROI calculator form, fetches computed figures from /api/roi,
// and renders a markdown Statement of Work in a dialog.

(function () {
  const form = document.getElementById("roi-form");
  const btn = document.getElementById("generate-sow");
  const dialog = document.getElementById("sow-dialog");
  const content = document.getElementById("sow-content");
  const copyBtn = document.getElementById("sow-copy");
  const dlBtn = document.getElementById("sow-download");
  const closeBtn = document.getElementById("sow-close");

  if (!form || !btn || !dialog || !content) return;

  function usd(cents) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents);
  }

  async function buildSow() {
    const data = new FormData(form);
    const qs = new URLSearchParams();
    qs.set("instances", data.get("instances"));
    qs.set("incidents", data.get("incidents"));
    qs.set("tasks", data.get("tasks"));
    qs.set("hourlyRate", data.get("hourlyRate"));

    const res = await fetch("/api/roi?" + qs.toString());
    const roi = await res.json();

    const md = [
      "# SangamaDB AI — Statement of Work",
      "",
      "DRAFT for discussion. Not an offer until signed.",
      "",
      "## Parties",
      "Provider: SangamaDB AI",
      "Customer: ____________________",
      "Date: ____________________",
      "",
      "## Scope",
      "Estate: " + roi.input.instances + " instances",
      "Services:",
      "- AGT-01 Incident Triage and RCA — $145 per verified RCA",
      "- AGT-02 Query and Index Tuning — $320 per clone-verified optimisation",
      "- AGT-03 Access Provisioning — $45 per least-privilege ticket",
      "- AGT-04 Release Gate and Runbooks — $85 per safe execution",
      "- AGT-05 Knowledge Assistant — Included",
      "",
      "## Outcome units and prices",
      "- Estimated annual outcome fees: " + usd(roi.outcomeAnnualUsd),
      "- Estimated annual review time: " + usd(roi.reviewAnnualUsd),
      "- Hours reclaimed annually: " + roi.hoursReclaimedAnnual.toLocaleString(),
      "- Net savings: " + usd(roi.netSavingsAnnualUsd),
      "",
      "## Verification rules",
      "- AGT-01: posted within 180s SLA and DBA confirms cause",
      "- AGT-02: reads/latency improve at least 30% on clone, change approved",
      "- AGT-03: dual approved, exit code 0, revocation scheduled",
      "- AGT-04: not overridden and confirmed by DBA (gate block); or approved and exit code 0 (runbook)",
      "- AGT-05: executes nothing; bills nothing",
      "",
      "## Assumptions",
      "- Platform fee: $2,000/month",
      "- Hours per incident: 4",
      "- Hours per task: 2",
      "- Routine hours per instance: 1",
      "- Review hours per incident: 0.5",
      "- Review hours per task: 0.25",
      "- Review hours per instance: 0.25",
      "- Task mix: AGT-02 30%, AGT-03 40%, AGT-04 30%",
      "",
      "## Security commitments (design goals)",
      "- Only scrubbed metadata leaves the customer network",
      "- Model output validated by schema; no executable text from model",
      "- Roles enforced server-side; tenant id from authenticated identity",
      "- Integration secrets encrypted with AES-256-GCM",
      "- Approver cannot approve their own request; dual control requires two different people",
      "- Fail closed on identity, Vault, or scrubber failure",
      "",
      "## Exclusions",
      "- Dedicated customer VPC / air-gapped deployment",
      "- SOC 2, ISO 27001, PCI DSS, GLBA, DORA, RBI compliance (not claimed)",
      "- Full MCP server in connector (v1)",
      "- CyberArk, Entra ID principals, Jira, Teams/Slack bots",
      "",
      "## Signature",
      "Provider signature: ____________________   Date: ____________________",
      "Customer signature: ____________________   Date: ____________________",
      "",
      "*Estimate, not a quote. Figures are design goals until measured or audited.*",
    ].join("\n");

    content.textContent = md;
    dialog.showModal();
  }

  btn.addEventListener("click", buildSow);

  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(content.textContent);
  });

  dlBtn.addEventListener("click", () => {
    const blob = new Blob([content.textContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sow.md";
    a.click();
    URL.revokeObjectURL(url);
  });

  closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
})();
