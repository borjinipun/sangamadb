import { type Child } from "hono/jsx"

export function Nav({ appUrl }: { appUrl?: string }) {
  const workbench = appUrl ? (
    <a href={appUrl} class="nav-link">
      Open workbench
    </a>
  ) : null
  return (
    <nav class="nav">
      <div class="brand">
        <span class="badge">RaaS</span> SangamaDB AI
      </div>
      <a href="/services" class="nav-link">Services</a>
      <a href="/security" class="nav-link">Security</a>
      <a href="/pricing" class="nav-link">Pricing</a>
      {workbench}
      <a href="/audit" class="button button-primary">
        Book 48-hr sandbox audit
      </a>
    </nav>
  )
}

export function DemoLink({
  appUrl,
  label = "See the live demo",
  href = "/demo",
}: {
  appUrl?: string
  label?: string
  href?: string
}) {
  if (!appUrl) return null
  return (
    <a href={`${appUrl}${href}`} class="button">
      {label}
    </a>
  )
}

export function Footer() {
  return (
    <footer class="footer">
        <div class="footer-grid">
        <div>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/contact">Contact</a>
        </div>
        <p class="footer-note">
          SangamaDB AI &mdash; design goals only until measured or audited.
        </p>
      </div>
    </footer>
  )
}

export function Layout({
  children,
  title,
  appUrl,
  description,
}: {
  children: Child
  title?: string
  appUrl?: string
  description?: string
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ? `${title} &middot; SangamaDB AI` : "SangamaDB AI"}</title>
        {description && <meta name="description" content={description} />}
        <style>{tokenCss}</style>
      </head>
      <body class="page">
        <Nav appUrl={appUrl} />
        <main class="wrap">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

const tokenCss = `
:root {
  --color-canvas: #070B14;
  --color-surface: #0F172A;
  --color-safe: #10B981;
  --color-gate: #F59E0B;
  --color-blocked: #F43F5E;
  --font-sans: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { color-scheme: dark; }
body.page {
  background: var(--color-canvas);
  color: #e2e8f0;
  font-family: var(--font-sans);
  line-height: 1.6;
  min-height: 100vh;
}
.wrap { padding: 1.5rem 1rem; max-width: 900px; margin: 0 auto; }
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1rem;
  border-bottom: 1px solid #334155;
  background: var(--color-surface);
  position: sticky;
  top: 0;
  z-index: 10;
}
.brand { display: flex; align-items: center; gap: 0.5rem; font-weight: 700; font-size: 1.25rem; letter-spacing: -0.02em; }
.badge {
  display: inline-block;
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.15em 0.5em;
  border: 1px solid var(--color-gate);
  color: var(--color-gate);
  border-radius: 999px;
}
.nav-link { color: #94a3b8; text-decoration: none; padding: 0.25rem 0.5rem; border-radius: 4px; }
.nav-link:hover, .nav-link:focus-visible { color: #fff; background: rgba(255,255,255,0.05); }
.button {
  display: inline-block;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.button-primary {
  background: var(--color-safe);
  color: #020c07;
  border-color: var(--color-safe);
}
.button-primary:hover { opacity: 0.9; }
.footer {
  border-top: 1px solid #334155;
  padding: 2rem 1rem;
  background: var(--color-surface);
  color: #94a3b8;
  font-size: 0.875rem;
}
.footer-grid { display: flex; flex-direction: column; gap: 0.75rem; max-width: 900px; margin: 0 auto; }
.footer-grid a { color: #cbd5e1; text-decoration: none; }
.footer-grid a:hover { color: #fff; }
.footer-note { margin-top: 0.5rem; color: #64748b; }

/* Services list */
.services h1 { margin-bottom: 0.5rem; }
.services > p { color: #94a3b8; max-width: 60ch; margin-bottom: 1.5rem; }
.category-filter {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}
.filter-chip {
  display: inline-block;
  border: 1px solid #334155;
  color: #94a3b8;
  text-decoration: none;
  border-radius: 999px;
  padding: 0.2rem 0.7rem;
  font-size: 0.875rem;
}
.filter-chip:hover, .filter-chip:focus-visible { border-color: #64748b; color: #fff; }
.filter-chip.active {
  background: var(--color-safe);
  border-color: var(--color-safe);
  color: #020c07;
}
.service-list { list-style: none; display: flex; flex-direction: column; gap: 1rem; }
.service-card {
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 1.25rem;
  background: var(--color-surface);
}
.card-head { display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 0.5rem; }
.chip {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border: 1px solid var(--color-gate);
  color: var(--color-gate);
  padding: 0.1em 0.5em;
  border-radius: 4px;
}
.card-link { color: #e2e8f0; text-decoration: none; font-weight: 600; font-size: 1.1rem; }
.card-link:hover { color: var(--color-safe); }
.card-price { color: var(--color-safe); font-weight: 700; margin: 0.25rem 0; font-size: 1.1rem; }
.card-triggers, .card-guardrail { margin: 0.25rem 0; color: #94a3b8; font-size: 0.9rem; }
.card-guardrail { color: var(--color-gate); }

/* Service detail */
.service-detail { max-width: 700px; }
.detail-head { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
.back { color: #94a3b8; text-decoration: none; font-size: 0.95rem; }
.back:hover { color: #fff; }
.price { color: var(--color-safe); font-weight: 700; font-size: 1.25rem; margin: 0.25rem 0 1rem; }
.service-detail h2 {
  font-size: 1.1rem;
  color: #cbd5e1;
  margin: 1.5rem 0 0.5rem;
  border-bottom: 1px solid #334155;
  padding-bottom: 0.25rem;
}
.service-detail h2:first-child { margin-top: 0; border: none; }
.service-detail p { color: #cbd5e1; }
.guardrail-card {
  border: 1px solid var(--color-gate);
  border-radius: 6px;
  padding: 0.75rem 1rem;
  margin-top: 1rem;
  color: var(--color-gate);
  background: rgba(245, 158, 11, 0.08);
}
.steps { margin: 0.5rem 0 1rem 1.25rem; color: #cbd5e1; }

/* Security page */
.security h2 { font-size: 1.1rem; color: #cbd5e1; margin: 1.5rem 0 0.5rem; border-bottom: 1px solid #334155; padding-bottom: 0.25rem; }
.security h2:first-child { margin-top: 0; border: none; }
.security p, .security li { color: #cbd5e1; }
.lead { color: #94a3b8; max-width: 60ch; margin-bottom: 1.5rem; }
.scrub-example {
  display: flex;
  gap: 1rem;
  align-items: center;
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 1rem;
  margin: 1rem 0;
  background: var(--color-surface);
}
.scrub-before, .scrub-after { color: #e2e8f0; }
.scrub-arrow { color: var(--color-safe); font-size: 1.25rem; }
.scrub-note { color: #94a3b8; font-size: 0.9rem; margin-top: 0.5rem; }
.guard-table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
.guard-table th, .guard-table td {
  border: 1px solid #334155;
  padding: 0.5rem 0.75rem;
  text-align: left;
  color: #cbd5e1;
  font-size: 0.95rem;
}
.guard-table th { background: #1e293b; color: #e2e8f0; }
.claims {
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 1rem;
  margin-top: 1.5rem;
  background: rgba(30, 41, 59, 0.5);
  color: #94a3b8;
  font-size: 0.95rem;
}

/* Pricing page */
.pricing h2 { font-size: 1.1rem; color: #cbd5e1; margin: 1.5rem 0 0.5rem; border-bottom: 1px solid #334155; padding-bottom: 0.25rem; }
.pricing h2:first-child { margin-top: 0; border: none; }
.tier-table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
.tier-table th, .tier-table td {
  border: 1px solid #334155;
  padding: 0.75rem;
  text-align: left;
  color: #cbd5e1;
}
.tier-table th { background: #1e293b; color: #e2e8f0; }
.sla { color: #94a3b8; font-size: 0.95rem; margin-top: 0.5rem; }
.roi-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin: 1rem 0; align-items: end; }
.slider-row { display: flex; flex-direction: column; gap: 0.35rem; }
.slider-row label { display: flex; justify-content: space-between; color: #cbd5e1; font-size: 0.9rem; }
.slider-value { color: var(--color-safe); font-variant-numeric: tabular-nums; }
.slider-row input[type="range"] { width: 100%; accent-color: var(--color-safe); }
.roi-results { border: 1px solid #334155; border-radius: 6px; padding: 1rem; margin: 1rem 0; background: var(--color-surface); }
.roi-results h3 { margin-top: 0; color: #e2e8f0; }
.roi-table { width: 100%; border-collapse: collapse; margin: 0.5rem 0; }
.roi-table td { border-bottom: 1px solid #334155; padding: 0.5rem 0; color: #cbd5e1; }
.roi-table td.num { text-align: right; color: #e2e8f0; font-variant-numeric: tabular-nums; }
.roi-table td.net { color: var(--color-safe); font-weight: 700; }
.negative { color: var(--color-blocked); margin: 0.75rem 0; }
.estimate-label { color: #94a3b8; font-size: 0.9rem; font-style: italic; }
.assumptions { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; margin-top: 1rem; }
.assumptions dt { color: #94a3b8; font-size: 0.85rem; }
.assumptions dd { color: #e2e8f0; font-size: 0.9rem; margin: 0; padding-bottom: 0.75rem; border-bottom: 1px solid #334155; }
.task-mix { margin: 0; padding-left: 1rem; color: #cbd5e1; font-size: 0.85rem; }

/* Legal placeholders */
.legal h2, .legal h3 { color: #cbd5e1; margin: 1.5rem 0 0.5rem; }
.draft { color: var(--color-gate); font-weight: 700; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em; }

/* SOW dialog */
#sow-dialog { padding: 0; border: none; border-radius: 8px; background: var(--color-surface); box-shadow: 0 0 40px rgba(0,0,0,0.6); }
.sow-dialog-inner { padding: 1.5rem; max-width: 700px; max-height: 85vh; overflow: auto; }
.sow-close { position: absolute; top: 0.5rem; right: 0.75rem; background: none; border: none; color: #94a3b8; font-size: 1.5rem; cursor: pointer; }
.sow-close:hover { color: #fff; }
.sow-content { white-space: pre-wrap; font-family: var(--font-mono); font-size: 0.85rem; color: #cbd5e1; background: #070B14; border: 1px solid #334155; border-radius: 6px; padding: 1rem; margin: 1rem 0; }
.sow-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1rem; }

/* Audit lead form */
.audit-form { max-width: 560px; }
.audit-form h2, .audit-form h3 { color: #cbd5e1; margin: 1.5rem 0 0.5rem; }
.audit-form .field { margin: 0 0 1rem; }
.audit-form label { display: block; margin-bottom: 0.35rem; color: #cbd5e1; font-size: 0.95rem; }
.audit-form .required { color: var(--color-gate); }
.audit-form input, .audit-form textarea {
  width: 100%;
  background: #070B14;
  border: 1px solid #334155;
  border-radius: 6px;
  color: #e2e8f0;
  padding: 0.55rem 0.75rem;
  font-size: 1rem;
  box-sizing: border-box;
}
.audit-form input:focus, .audit-form textarea:focus {
  outline: 2px solid var(--color-safe);
  border-color: var(--color-safe);
}
.audit-form textarea { resize: vertical; min-height: 80px; }
.audit-form .turnstile-field { margin-bottom: 0; }
.audit-form .turnstile-missing { color: var(--color-blocked); background: rgba(244,63,94,0.1); border: 1px solid var(--color-blocked); border-radius: 6px; padding: 0.75rem; margin-top: 1rem; }
.audit-form .consent-field label { display: flex; align-items: flex-start; gap: 0.5rem; cursor: pointer; }
.audit-form .consent-field input[type="checkbox"] { width: auto; margin-top: 0.15rem; }
.audit-form .consent-field a { color: var(--color-safe); text-decoration: underline; }
.audit-form .consent-field a:hover { color: #7dd3fc; }
.audit-form .hint { color: #94a3b8; font-size: 0.85rem; margin-top: 0.3rem; }
.audit-form .actions { margin-top: 1rem; }
.form-result { padding: 0.75rem 1rem; border-radius: 6px; margin-top: 1rem; font-size: 0.95rem; }
.form-result.success { background: rgba(16,185,129,0.1); border: 1px solid var(--color-safe); color: var(--color-safe); }
.form-result.error { background: rgba(244,63,94,0.1); border: 1px solid var(--color-blocked); color: var(--color-blocked); }
`
