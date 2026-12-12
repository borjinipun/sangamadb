import { Layout } from "../layout"

export default function TermsPage({
  appUrl,
}: {
  appUrl?: string
}) {
  return (
    <Layout appUrl={appUrl} title="Terms">
      <section class="legal">
        <h1>Terms</h1>
        <p class="draft">Draft &mdash; pending legal review.</p>
        <p>
          These terms are a draft and are pending legal review. They do not yet
          reflect final pricing, SLA, or contracting positions.
        </p>
        <p>
          Enterprise SLA figures (&lt;3 min P1 RCA, &ge;40% less CPU wait, audit
          readiness) are contract targets, agreed after the diagnostic.
        </p>
      </section>
    </Layout>
  )
}
