import { findService } from "../content/services"
import { Layout, DemoLink } from "../layout"

export default function ServicePage({
  appUrl,
  slug,
}: {
  appUrl?: string
  slug: string
}) {
  const service = findService(slug)
  if (!service) {
    return (
      <Layout appUrl={appUrl} title="Service not found">
        <section class="notfound">
          <h1>Service not found</h1>
          <p>No service matches the slug "{slug}".</p>
          <p><a href="/services">Browse services</a></p>
        </section>
      </Layout>
    )
  }
  return (
    <Layout appUrl={appUrl} title={service.name}>
      <section class="service-detail">
        <div class="detail-head">
          <span class="chip">{service.code}</span>
          <a href="/services" class="back">&larr; Back to services</a>
        </div>
        <h1>{service.name}</h1>
        <p class="price">{service.price}</p>

        <h2>Problem</h2>
        <p>{service.problem}</p>

        <h2>What it reads</h2>
        <p>{service.reads}</p>

        <h2>How it works</h2>
        <ol class="steps">
          {service.workflow.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        <h2>What needs approval</h2>
        <p>{service.approval}</p>

        <h2>How the outcome is verified</h2>
        <p>{service.verified}</p>

        <h2>Billing</h2>
        <p>{service.billed}</p>

        <div class="guardrail-card">
          <strong>Guardrail:</strong> {service.guardrail}
        </div>

        <DemoLink appUrl={appUrl} label="Try the demo" href="/demo" />
      </section>
    </Layout>
  )
}
