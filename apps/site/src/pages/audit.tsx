import { Layout, DemoLink } from "../layout"

export default function AuditPage({
  appUrl,
  siteKey,
}: {
  appUrl?: string
  siteKey?: string
}) {
  const hasSiteKey = !!siteKey
  const siteKeyValue = siteKey ?? ""
  return (
    <Layout appUrl={appUrl} title="Sandbox audit request">
      <section class="audit-form">
        <h1>Book 48-hr sandbox audit</h1>
        <p class="lead">
          Request a free 48-hour sandbox audit of your Microsoft SQL Server
          estate. We’ll diagnose incidents, tune queries, and show you how
          AGT-01 through AGT-5 can help — with no writes to your production
          systems.
        </p>

        <form id="lead-form" action="/api/leads" method="post" novalidate>
          <div class="field">
            <label>Full name <span class="required">*</span></label>
            <input type="text" name="name" required minlength={1} maxlength={100} />
          </div>

          <div class="field">
            <label>Work email <span class="required">*</span></label>
            <input type="email" name="email" required maxlength={200} />
          </div>

          <div class="field">
            <label>Company <span class="required">*</span></label>
            <input type="text" name="company" required minlength={1} maxlength={150} />
          </div>

          <div class="field">
            <label>
              Number of instances <span class="required">*</span>
            </label>
            <input
              type="number"
              name="instanceCount"
              required
              min={1}
              max={10000}
              value={25}
            />
          </div>

          <div class="field">
            <label>Message (optional)</label>
            <textarea name="message" maxlength={2000} rows={3}></textarea>
          </div>

          {hasSiteKey ? (
            <>
              <div class="field turnstile-field">
                <label>Verify <span class="required">*</span></label>
                <div class="cf-turnstile" data-sitekey={siteKeyValue}></div>
                <input type="hidden" name="turnstileToken" id="turnstile-token" />
              </div>
            </>
          ) : (
            <p class="turnstile-missing">
              Turnstile is not configured on this site. Contact support to
              submit this form.
            </p>
          )}

          <div class="field consent-field">
            <label>
              <input
                type="checkbox"
                name="consent"
                value="true"
                required
                aria-describedby="consent-info"
              />
              I consent to SangamaDB AI processing my details to arrange a
              sandbox audit.
              <a href="/privacy">Privacy notice (draft)</a>
            </label>
            <p id="consent-info" class="hint">
              The box must be ticked. We will not use your details for marketing.
            </p>
          </div>

          <div class="actions">
            <button type="submit" class="button button-primary" id="submit-btn">
              Request audit
            </button>
          </div>
        </form>

        <div id="form-result" class="form-result" aria-live="polite"></div>
      </section>

      <script src="/audit-form.js"></script>
    </Layout>
  )
}
