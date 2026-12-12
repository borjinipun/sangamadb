import { Hono } from "hono"
import { type ContentfulStatusCode } from "hono/utils/http-status"
import { type D1Database } from "@cloudflare/workers-types"
import { findService } from "./content/services"
import { Layout, DemoLink } from "./layout"
import Home from "./pages/index"
import ServicesPage from "./pages/services"
import ServicePage from "./pages/service"
import SecurityPage from "./pages/security"
import PricingPage from "./pages/pricing"
import PrivacyPage from "./pages/privacy"
import TermsPage from "./pages/terms"
import AuditPage from "./pages/audit"
import NotFound from "./pages/not-found"
import { parseRoiInput, computeRoi } from "./lib/roi.server"
import { handleLeadSubmission, resetRateLimit } from "./lib/leads"

export type Env = {
  Bindings: {
    APP_URL?: string
    TURNSTILE_SECRET?: string
    TURNSTILE_SITE_KEY?: string
    DB?: D1Database
    send_email?: unknown
  }
}

const app = new Hono<Env>()

// Security headers (spec: apps/landing.md Security headers).
app.use("*", async (c, next) => {
  c.header(
    "Content-Security-Policy",
    "default-src 'self'; frame-ancestors 'none'; connect-src 'self' https://challenges.cloudflare.com;"
  )
  c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
  c.header("X-Content-Type-Options", "nosniff")
  c.header("Referrer-Policy", "no-referrer")
  c.header("X-Frame-Options", "DENY")
  await next()
})

app.get("/", async (c) => {
  return c.html(
    <Layout
      appUrl={c.env.APP_URL}
      title="Home"
      description="Pay for database outcomes, not DBA hours. Five AI agents for regulated Microsoft SQL Server estates."
    >
      <Home appUrl={c.env.APP_URL} />
    </Layout>
  )
})

app.get("/services", async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Services">
      <ServicesPage appUrl={c.env.APP_URL} category={c.req.query("category")} />
    </Layout>
  )
})

app.get("/services/:slug", async (c) => {
  const service = findService(c.req.param("slug"))
  if (!service) {
    return c.html(
      <Layout appUrl={c.env.APP_URL} title="Service not found">
        <section class="notfound">
          <h1>Service not found</h1>
          <p>No service matches that slug.</p>
          <p><a href="/services">Browse services</a></p>
        </section>
      </Layout>,
      404
    )
  }
  return c.html(
    <Layout appUrl={c.env.APP_URL} title={service.name}>
      <ServicePage appUrl={c.env.APP_URL} slug={c.req.param("slug")} />
    </Layout>
  )
})

app.get("/security", async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Security">
      <SecurityPage appUrl={c.env.APP_URL} />
    </Layout>
  )
})

app.get("/pricing", async (c) => {
  const input = parseRoiInput(new URLSearchParams(c.req.query()))
  const result = computeRoi(input)
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Pricing">
      <PricingPage appUrl={c.env.APP_URL} roi={{ input, ...result }} />
    </Layout>
  )
})

app.get("/api/roi", async (c) => {
  const input = parseRoiInput(new URLSearchParams(c.req.query()))
  const result = computeRoi(input)
  return c.json({ input, ...result })
})

app.post("/api/leads", async (c) => {
  const contentLength = c.req.header("content-length")
  if (contentLength && Number(contentLength) > 10 * 1024) {
    return c.json({ error: "body too large" }, 413)
  }

  let body: unknown
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: "invalid json" }, 400)
  }

  const ip = c.req.header("cf-connecting-ip") || "unknown"
  const now = new Date().toISOString()

  const { status, json } = await handleLeadSubmission({
    db: c.env.DB as D1Database,
    body,
    secret: c.env.TURNSTILE_SECRET,
    ip,
    now,
    fetchFn: fetch,
  })

  // Optional notification: send_email after insert; failure must not fail the request.
  if (status === 201 && c.env.send_email) {
    try {
      await (c.env.send_email as unknown as { send: () => Promise<void> }).send()
    } catch {
      // swallow — notification failure must not fail the request
    }
  }

  return c.json(json, status as ContentfulStatusCode)
})

app.get("/privacy", async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Privacy">
      <PrivacyPage appUrl={c.env.APP_URL} />
    </Layout>
  )
})

app.get("/terms", async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Terms">
      <TermsPage appUrl={c.env.APP_URL} />
    </Layout>
  )
})

app.get("/robots.txt", async (c) => {
  return c.body(
    "User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n",
    200,
    { "content-type": "text/plain" }
  )
})

app.get("/sitemap.xml", async (c) => {
  const urls = ["", "/services", "/security", "/pricing", "/privacy", "/terms"]
    .map((p) => `<url><loc>https://example.com${p}</loc></url>`)
    .join("")
  return c.body(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    200,
    { "content-type": "application/xml" }
  )
})

app.get("/audit", async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Sandbox audit request">
      <AuditPage appUrl={c.env.APP_URL} siteKey={c.env.TURNSTILE_SITE_KEY} />
    </Layout>
  )
})

app.notFound(async (c) => {
  return c.html(
    <Layout appUrl={c.env.APP_URL} title="Not found">
      <NotFound />
    </Layout>,
    404
  )
})

export { resetRateLimit }
export default app
