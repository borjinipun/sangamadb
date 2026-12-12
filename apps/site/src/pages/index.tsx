import { Layout, DemoLink } from "../layout"

export default function Home({
  appUrl,
}: {
  appUrl?: string
}) {
  return (
    <Layout
      appUrl={appUrl}
      title="Home"
      description="Pay for database outcomes, not DBA hours. Five AI agents for regulated Microsoft SQL Server estates."
    >
      <section class="hero">
        <span class="pill">Designed for regulated Microsoft SQL Server estates</span>
        <h1>Pay for database outcomes, not DBA hours.</h1>
        <p class="hero-sub">
          Five AI agents diagnose incidents, tune queries, provision access and gate releases. Your people
          approve every production change.
        </p>
        <div class="hero-buttons">
          <DemoLink appUrl={appUrl} label="See the live demo" href="/demo" />
          <a href="/audit" class="button">
            Book 48-hr sandbox audit
          </a>
        </div>
      </section>

      <section class="proof">
        <h2>Proof points</h2>
        <ul class="proof-list">
          <li>
            <span class="label">Design target</span>
            &le; 3 min: root-cause note after an alert (P95)
          </li>
          <li>
            <span class="label">Design target</span>
            No row data: only scrubbed metadata leaves your network
          </li>
          <li>
            <span class="label">Design target</span>
            100%: production writes need human sign-off
          </li>
        </ul>
      </section>

      <section class="how">
        <h2>How it works</h2>
        <ol class="steps">
          <li>Alert &mdash; monitoring fires an incident</li>
          <li>Read-only inspection &mdash; agent inspects metadata in your network</li>
          <li>Scrubbed &mdash; PII removed before anything leaves your estate</li>
          <li>Diagnosis and script &mdash; agent proposes a fix with a rollback</li>
          <li>Human approval &mdash; your DBA signs off the production change</li>
          <li>Recorded &mdash; every action appended to the audit ledger</li>
        </ol>
      </section>
    </Layout>
  )
}
