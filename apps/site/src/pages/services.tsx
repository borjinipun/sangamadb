import { SERVICES, categories } from "../content/services"
import { Layout, DemoLink } from "../layout"

export default function ServicesPage({
  appUrl,
  category,
}: {
  appUrl?: string
  category?: string
}) {
  const filtered = category
    ? SERVICES.filter((s) => s.category === category)
    : SERVICES
  const active = category ? category : "All"
  return (
    <Layout appUrl={appUrl} title="Services">
      <section class="services">
        <h1>Services</h1>
        <p>
          Five AI agents for regulated Microsoft SQL Server estates. Each service is
          scoped to what it reads, what needs approval, and how the outcome is verified
          and billed.
        </p>

        <div class="category-filter">
          <a
            href="/services"
            class={`filter-chip ${active === "All" ? "active" : ""}`}
          >
            All
          </a>
          {categories().map((cat) => (
            <a
              key={cat}
              href={`/services?category=${encodeURIComponent(cat)}`}
              class={`filter-chip ${active === cat ? "active" : ""}`}
            >
              {cat}
            </a>
          ))}
        </div>

        <ul class="service-list">
          {filtered.map((service) => (
            <li key={service.slug} class="service-card">
              <div class="card-head">
                <span class="chip">{service.code}</span>
                <a href={`/services/${service.slug}`} class="card-link">
                  {service.name}
                </a>
              </div>
              <p class="card-price">{service.price}</p>
              <p class="card-triggers"><strong>Triggers:</strong> {service.triggers}</p>
              <p class="card-guardrail"><strong>Guardrail:</strong> {service.guardrail}</p>
              <DemoLink appUrl={appUrl} label="Try the demo" href="/demo" />
              <a href={`/services/${service.slug}`} class="button">
                View details
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  )
}
