import { Layout, DemoLink } from "../layout"
import { parseRoiInput, computeRoi, ROI_ASSUMPTIONS, ROI_LIMITS } from "../lib/roi.server"

type RoiResult = ReturnType<typeof computeRoi>

function fmtUsd(centsOrUsd: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(centsOrUsd)
}

export default function PricingPage({
  appUrl,
  roi,
}: {
  appUrl?: string
  roi?: RoiResult & { input: Parameters<typeof computeRoi>[0] }
}) {
  const tiers = [
    {
      name: "48-Hour Sandbox Diagnostic",
      estate: "1&ndash;5 non-production instances",
      price: "$0",
    },
    {
      name: "Core Operations",
      estate: "10&ndash;75 instances",
      price: "Platform fee (quoted) + outcome prices",
    },
    {
      name: "Enterprise Regulated",
      estate: "75+ instances",
      price: "Annual outcome retainer + gainshare (quoted)",
    },
  ]

  const limits = ROI_LIMITS
  const input = roi?.input ?? {
    instances: limits.instances.default,
    incidents: limits.incidents.default,
    tasks: limits.tasks.default,
    hourlyRate: limits.hourlyRate.default,
  }
  const result = roi ?? computeRoi(input)
  const negative = result.netSavingsAnnualUsd < 0

  return (
    <Layout appUrl={appUrl} title="Pricing">
      <section class="pricing">
        <h1>Pricing</h1>
        <p class="lead">
          Pay for database outcomes, not DBA hours. Outcome prices are charged
          only on verified outcomes (see <a href="/security">Security</a>).
        </p>

        <h2>Tiers</h2>
        <table class="tier-table">
          <thead>
            <tr><th>Tier</th><th>Estate</th><th>Price</th></tr>
          </thead>
          <tbody>
            {tiers.map((t) => (
              <tr key={t.name}>
                <td><strong>{t.name}</strong></td>
                <td>{t.estate}</td>
                <td>{t.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p class="sla">
          Enterprise SLA figures (&lt;3 min P1 RCA, &ge;40% less CPU wait, audit
          readiness) are listed as &ldquo;contract targets, agreed after the
          diagnostic&rdquo;.
        </p>

        <h2>ROI calculator</h2>
        <p class="lead">
          Four sliders, maths only from the published model. Label:
          &ldquo;Estimate, not a quote.&rdquo;
        </p>

        <form class="roi-form" action="/pricing" method="get">
          {Object.entries(limits).map(([key, lim]) => (
            <div key={key} class="slider-row">
              <label>
                {key.charAt(0).toUpperCase() + key.slice(1)}
                <span class="slider-value" id={`val-${key}`}>
                  {input[key as keyof typeof input]}
                </span>
              </label>
              <input
                type="range"
                name={key}
                min={String(lim.min)}
                max={String(lim.max)}
                step="1"
                value={String(input[key as keyof typeof input])}
                id={`sld-${key}`}
              />
            </div>
          ))}
          <input type="submit" value="Recalculate" class="button button-primary" />
        </form>

        <div class="roi-results">
          <h3>Results (annual)</h3>
          <table class="roi-table">
            <tbody>
              <tr><td>Current annual cost</td><td class="num">{fmtUsd(result.traditionalAnnualUsd)}</td></tr>
              <tr><td>Outcome fees</td><td class="num">{fmtUsd(result.outcomeAnnualUsd)}</td></tr>
              <tr><td>Your team&rsquo;s review time</td><td class="num">{fmtUsd(result.reviewAnnualUsd)}</td></tr>
              <tr><td class="net"><strong>Net savings</strong></td><td class="num net">{fmtUsd(result.netSavingsAnnualUsd)}</td></tr>
              <tr><td>Hours reclaimed</td><td class="num">{result.hoursReclaimedAnnual.toLocaleString()}</td></tr>
            </tbody>
          </table>
          {negative && (
            <p class="negative">
              At these inputs, outcome pricing costs more than your current
              operation.
            </p>
          )}
          <p class="estimate-label">Estimate, not a quote.</p>
        </div>

        <button id="generate-sow" class="button button-primary">
          Generate SOW
        </button>

        <dialog id="sow-dialog">
          <div class="sow-dialog-inner">
            <button id="sow-close" class="sow-close">&times;</button>
            <pre id="sow-content" class="sow-content"></pre>
            <div class="sow-actions">
              <button id="sow-copy" class="button">Copy</button>
              <button id="sow-download" class="button">Download .md</button>
            </div>
          </div>
        </dialog>

        <script src="/sow.js"></script>

        <h3>Assumptions</h3>
        <dl class="assumptions">
          <dt>Platform fee / month</dt>
          <dd>{fmtUsd(ROI_ASSUMPTIONS.platformFeeMonthlyUsd)}</dd>
          <dt>Hours / incident</dt>
          <dd>{ROI_ASSUMPTIONS.hoursPerIncident}</dd>
          <dt>Hours / task</dt>
          <dd>{ROI_ASSUMPTIONS.hoursPerTask}</dd>
          <dt>Routine hours / instance</dt>
          <dd>{ROI_ASSUMPTIONS.routineHoursPerInstance}</dd>
          <dt>Review hours / incident</dt>
          <dd>{ROI_ASSUMPTIONS.reviewHoursPerIncident}</dd>
          <dt>Review hours / task</dt>
          <dd>{ROI_ASSUMPTIONS.reviewHoursPerTask}</dd>
          <dt>Review hours / instance</dt>
          <dd>{ROI_ASSUMPTIONS.reviewHoursPerInstance}</dd>
          <dt>Task mix</dt>
          <dd>
            <ul class="task-mix">
              {Object.entries(ROI_ASSUMPTIONS.taskMix).map(([agent, share]) => (
                <li key={agent}>
                  {agent}: {(share * 100).toFixed(0)}%
                </li>
              ))}
            </ul>
          </dd>
        </dl>
      </section>
    </Layout>
  )
}
