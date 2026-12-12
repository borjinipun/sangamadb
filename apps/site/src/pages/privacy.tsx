import { Layout } from "../layout"

export default function PrivacyPage({
  appUrl,
}: {
  appUrl?: string
}) {
  return (
    <Layout appUrl={appUrl} title="Privacy">
      <section class="legal">
        <h1>Privacy</h1>
        <p class="draft">Draft &mdash; pending legal review.</p>
        <p>
          This privacy notice is a draft and is pending legal review. It does
          not yet reflect final positions under the India DPDP Act, GDPR, or
          any other regime.
        </p>
        <p>
          Row data and literal values never leave your network. Only scrubbed
          metadata is sent to the control plane. See
          <a href="/security">Security</a>.
        </p>
      </section>
    </Layout>
  )
}
