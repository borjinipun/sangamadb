import { Layout } from "../layout"
import { raw } from "hono/utils/html"

export default function SecurityPage({
  appUrl,
}: {
  appUrl?: string
}) {
  return (
    <Layout appUrl={appUrl} title="Security">
      <section class="security">
        <h1>Security</h1>
        <p class="lead">
          Guardrails and architecture for InfoSec. SangamaDB AI is designed to
          support InfoSec controls &mdash; certifications and uptime claims are
          design goals until measured or audited.
        </p>

        <h2>What leaves your network</h2>
        <p>
          Nothing but scrubbed metadata. Row data and literal values never
          leave your estate; the connector scrubs PII in your network before
          anything is sent to the control plane. Example:
        </p>
        <div class="scrub-example">
          <div class="scrub-before">
            <strong>Before (your network):</strong>{" "}
            <code>{raw("WHERE SSN = '991-00-4412'")}</code>
          </div>
          <div class="scrub-arrow">&#8594;</div>
          <div class="scrub-after">
            <strong>After (scrubbed):</strong>{" "}
            <code>{raw("WHERE SSN = @p1")}</code>
          </div>
        </div>
        <p class="scrub-note">
          The value <code>{raw("'991-00-4412'")}</code> is made-up; real values
          are replaced with bound parameters.
        </p>

        <h2>Read-only vs gated writes</h2>
        <table class="guard-table">
          <thead>
            <tr>
              <th>Operation</th>
              <th>Default</th>
              <th>Production write requires</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Incident triage (AGT-01)</td>
              <td>Read-only inspection</td>
              <td>KILL_SESSION needs two approvers</td>
            </tr>
            <tr>
              <td>Query and index tuning (AGT-02)</td>
              <td>Read-only scan; clone test</td>
              <td>Index change needs dual control + maintenance window</td>
            </tr>
            <tr>
              <td>Access provisioning (AGT-03)</td>
              <td>Least-privilege grant</td>
              <td>Two approvers; no db_owner/sysadmin; auto expiry</td>
            </tr>
            <tr>
              <td>Release gate (AGT-04)</td>
              <td>Pipeline lint blocks defects</td>
              <td>Blocks destructive migrations; runbooks gated</td>
            </tr>
            <tr>
              <td>Knowledge assistant (AGT-05)</td>
              <td>Read-only Q&amp;A</td>
              <td>Executes nothing &mdash; no write path at all</td>
            </tr>
          </tbody>
        </table>

        <h2>Human approval</h2>
        <ul>
          <li>Every production change is proposed as a script with an attached rollback.</li>
          <li>Dual control applies to session kills, index changes, and access grants.</li>
          <li>Approvals are recorded in the append-only audit ledger.</li>
        </ul>

        <h2>Integrations</h2>
        <ul>
          <li>Alerts: Dynatrace, Splunk, SolarWinds.</li>
          <li>Ticketing: ServiceNow.</li>
          <li>CI pipelines: Sangama.Lint fails the build on destructive rules.</li>
        </ul>

        <p class="claims">
          <strong>Claims policy:</strong> Compliance certifications, MTTR and
          uptime figures, and &ldquo;zero PII&rdquo; claims are not presented as
          verified facts. They are design goals until measured or audited. No
          customer logos or testimonials are published.
        </p>
      </section>
    </Layout>
  )
}
