import { describe, expect, it, beforeEach } from "vitest"
import app, { type Env, resetRateLimit } from "../src/index"
import { handleLeadSubmission } from "../src/lib/leads"
import { verifyTurnstile } from "../src/lib/turnstile"
import { computeRoi, ROI_LIMITS } from "../src/lib/roi.server"
import { type D1Database } from "@cloudflare/workers-types"

const empty = {}

const CLAIMS = ["SOC 2 TYPE II", "-78%", "99.94"]

// Mock D1 database that records inserts
type MockDbPrepared = {
  bind: (...args: unknown[]) => MockDbRun
}
type MockDbRun = {
  run: () => Promise<{ success: boolean }>
}
type MockDb = {
  prepare: (sql: string) => MockDbPrepared
  inserts: Array<{ sql: string; args: unknown[] }>
}

function makeMockDb(): MockDb {
  const db: MockDb = { inserts: [], prepare: () => ({ bind: () => ({ run: async () => ({ success: true }) }) }) }
  const origPrepare = db.prepare
  db.prepare = (sql: string) => {
    const prepared = origPrepare(sql)
    const origBind = prepared.bind
    prepared.bind = (...args: unknown[]) => {
      db.inserts.push({ sql, args })
      return origBind(...args)
    }
    return prepared
  }
  return db
}

const validLead = {
  name: "Jane DBA",
  email: "jane@example.com",
  company: "Contoso Ltd",
  instanceCount: 25,
  message: "Please help",
  consent: true,
  turnstileToken: "valid-token",
}

const envWithDb = (db: MockDb, secret: string | null = "test-secret"): Env["Bindings"] => ({
  APP_URL: "",
  ...(secret !== null ? { TURNSTILE_SECRET: secret, TURNSTILE_SITE_KEY: "test-site-key" } : {}),
  DB: db as unknown as D1Database,
})

async function mockFetchSuccess(): Promise<Response> {
  return new Response(JSON.stringify({ success: true }), { status: 200 })
}

async function mockFetchFailure(): Promise<Response> {
  return new Response(JSON.stringify({ success: false }), { status: 200 })
}


describe("new routes", () => {
  it("serves /security with guardrails content", async () => {
    const res = await app.request("http://localhost/security", {}, empty)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("Security")
    expect(html).toContain("Read-only vs gated writes")
    expect(html).toContain("WHERE SSN = '991-00-4412'")
    expect(html).toContain("WHERE SSN = @p1")
    expect(html).toContain("two approvers")
    expect(html).toContain("audit ledger")
    expect(html).toContain("design goals until measured or audited")
  })

  it("serves /pricing with tiers and calculator defaults", async () => {
    const res = await app.request("http://localhost/pricing", {}, empty)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("Pricing")
    expect(html).toContain("48-Hour Sandbox Diagnostic")
    expect(html).toContain("Core Operations")
    expect(html).toContain("Enterprise Regulated")
    expect(html).toContain("$0")
    // Defaults from ROI_LIMITS
    expect(html).toContain(String(ROI_LIMITS.instances.default))
    expect(html).toContain(String(ROI_LIMITS.incidents.default))
    expect(html).toContain(String(ROI_LIMITS.tasks.default))
    expect(html).toContain(String(ROI_LIMITS.hourlyRate.default))
    // Matches contracts test snapshot for default input
    expect(html).toContain("$297,000") // traditionalAnnualUsd
    expect(html).toContain("$159,240") // outcomeAnnualUsd
    expect(html).toContain("$41,250") // reviewAnnualUsd
    expect(html).toContain("$96,510") // netSavingsAnnualUsd
    expect(html).toContain("2,325") // hoursReclaimedAnnual
    expect(html).toContain("Estimate, not a quote.")
    expect(html).toContain("Assumptions")
    expect(html).toContain("Platform fee / month")
  })

  it("calculator responds to query params", async () => {
    const res = await app.request(
      "http://localhost/pricing?instances=10&incidents=5&tasks=10&hourlyRate=60",
      {},
      empty
    )
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("At these inputs, outcome pricing costs more than your current operation.")
  })

  it("SOW dialog elements are present on the pricing page", async () => {
    const res = await app.request("http://localhost/pricing", {}, empty)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("Generate SOW")
    expect(html).toContain("sow-dialog")
    expect(html).toContain("sow-content")
    expect(html).toContain("sow-copy")
    expect(html).toContain("sow-download")
    expect(html).toContain("/sow.js")
  })

  it("/api/roi returns JSON matching computeRoi", async () => {
    const res = await app.request(
      "http://localhost/api/roi?instances=25&incidents=20&tasks=60&hourlyRate=110",
      {},
      empty
    )
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toContain("application/json")
    const body = (await res.json()) as Record<string, unknown>
    expect(body.input).toEqual({ instances: 25, incidents: 20, tasks: 60, hourlyRate: 110 })
    expect(body).toMatchObject(computeRoi({ instances: 25, incidents: 20, tasks: 60, hourlyRate: 110 }))
  })

  it("/api/roi falls back to defaults", async () => {
    const res = await app.request("http://localhost/api/roi", {}, empty)
    const body = (await res.json()) as Record<string, unknown>
    expect(body.input).toEqual({
      instances: ROI_LIMITS.instances.default,
      incidents: ROI_LIMITS.incidents.default,
      tasks: ROI_LIMITS.tasks.default,
      hourlyRate: ROI_LIMITS.hourlyRate.default,
    })
  })

  it("serves /privacy and /terms marked draft", async () => {
    for (const route of ["/privacy", "/terms"]) {
      const res = await app.request(`http://localhost${route}`, {}, empty)
      expect(res.status).toBe(200, route)
      const html = await res.text()
      expect(html).toContain("Draft")
      expect(html).toContain("pending legal review")
    }
  })

  it("serves robots.txt and sitemap.xml", async () => {
    const robots = await app.request("http://localhost/robots.txt", {}, empty)
    expect(robots.status).toBe(200)
    const rt = await robots.text()
    expect(rt).toContain("User-agent: *")
    expect(rt).toContain("Sitemap:")

    const sitemap = await app.request("http://localhost/sitemap.xml", {}, empty)
    expect(sitemap.status).toBe(200)
    const sm = await sitemap.text()
    expect(sm).toContain("urlset")
    expect(sm).toContain("https://example.com/services")
    expect(sm).toContain("https://example.com/privacy")
    expect(sm).toContain("https://example.com/terms")
  })

  it("claims policy: no verified certification or metric claims on any page", async () => {
    const routes = [
      "/", "/services", "/security", "/pricing", "/privacy", "/terms",
      "/services/incident-triage", "/services/query-tuning",
      "/services/access-provisioning", "/services/release-gate",
      "/services/knowledge-assistant",
    ]
    for (const route of routes) {
      const res = await app.request(`http://localhost${route}`, {}, empty)
      expect(res.status).toBe(200, route)
      const html = await res.text()
      for (const claim of CLAIMS) {
        expect(html).not.toContain(claim, `${route} contains ${claim}`)
      }
    }
  })

  it("404 for unknown route", async () => {
    const res = await app.request("http://localhost/no-such-page", {}, empty)
    expect(res.status).toBe(404)
  })
})

describe("audit lead form", () => {
  it("renders the form with fields and consent checkbox", async () => {
    const db = makeMockDb()
    const res = await app.request(
      "http://localhost/audit",
      {},
      envWithDb(db)
    )
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("Book 48-hr sandbox audit")
    expect(html).toContain("name=\"name\"")
    expect(html).toContain("name=\"email\"")
    expect(html).toContain("name=\"company\"")
    expect(html).toContain("name=\"instanceCount\"")
    expect(html).toContain("name=\"message\"")
    expect(html).toContain("name=\"consent\"")
    expect(html).toContain("Privacy notice (draft)")
    expect(html).toContain("/audit-form.js")
  })

  it("renders Turnstile widget when site key is configured", async () => {
    const db = makeMockDb()
    const res = await app.request(
      "http://localhost/audit",
      {},
      envWithDb(db, "test-secret")
    )
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("cf-turnstile")
    expect(html).toContain("data-sitekey")
    expect(html).not.toContain("Turnstile is not configured")
  })

  it("shows missing Turnstile notice when site key is empty", async () => {
    const db = makeMockDb()
    const res = await app.request(
      "http://localhost/audit",
      {},
      envWithDb(db, null)
    )
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("Turnstile is not configured")
  })
})

describe("POST /api/leads", () => {
  beforeEach(() => {
    resetRateLimit()
  })

  it("success: valid lead inserts and returns 201", async () => {
    const db = makeMockDb()
    const origFetch = globalThis.fetch
    // stub Turnstile verification for this HTTP-level test
    globalThis.fetch = mockFetchSuccess as unknown as typeof fetch
    try {
      const res = await app.request(
        "http://localhost/api/leads",
        { method: "POST", body: JSON.stringify(validLead) },
        envWithDb(db)
      )
      expect(res.status).toBe(201)
      const json = await res.json()
      expect(json.ok).toBe(true)
      expect(db.inserts).toHaveLength(1)
      expect(db.inserts[0].sql).toContain("INSERT INTO leads")
      expect(db.inserts[0].args[1]).toBe("Jane DBA")
      expect(db.inserts[0].args[2]).toBe("jane@example.com")
      expect(db.inserts[0].args[3]).toBe("Contoso Ltd")
      expect(db.inserts[0].args[4]).toBe(25)
      expect(db.inserts[0].args[5]).toBe("Please help")
      expect(typeof db.inserts[0].args[6]).toBe("string") // consent_at timestamp
      expect(typeof db.inserts[0].args[7]).toBe("string") // created_at timestamp
    } finally {
      globalThis.fetch = origFetch
    }
  })

  it("rejects missing consent", async () => {
    const db = makeMockDb()
    const res = await app.request(
      "http://localhost/api/leads",
      { method: "POST", body: JSON.stringify({ ...validLead, consent: false }) },
      envWithDb(db)
    )
    expect(res.status).toBe(400)
    expect(db.inserts).toHaveLength(0)
  })

  it("rejects bad Turnstile token", async () => {
    const db = makeMockDb()
    // Override verifyTurnstile to fail by passing a bad secret (no network mock needed;
    // handleLeadSubmission calls real fetch which will fail in test env → treated as failure)
    const res = await app.request(
      "http://localhost/api/leads",
      { method: "POST", body: JSON.stringify(validLead) },
      envWithDb(db, "")
    )
    expect(res.status).toBe(400)
    expect(db.inserts).toHaveLength(0)
  })

  it("rejects oversize body (> 10 KB)", async () => {
    const db = makeMockDb()
    const bigMessage = "x".repeat(20000)
    const res = await app.request(
      "http://localhost/api/leads",
      {
        method: "POST",
        body: JSON.stringify({ ...validLead, message: bigMessage }),
      },
      envWithDb(db)
    )
    expect(res.status).toBe(413)
    expect(db.inserts).toHaveLength(0)
  })

  it("rejects invalid email", async () => {
    const db = makeMockDb()
    const res = await app.request(
      "http://localhost/api/leads",
      { method: "POST", body: JSON.stringify({ ...validLead, email: "not-an-email" }) },
      envWithDb(db)
    )
    expect(res.status).toBe(400)
    expect(db.inserts).toHaveLength(0)
  })

  it("rate limits after 5 submissions per hour per IP", async () => {
    const db = makeMockDb()
    const ip = "1.2.3.4"
    const secret = "test-secret"

    // First 5 should succeed (mock fetch will fail in test env though, so we test
    // handleLeadSubmission directly with a mock fetch instead)
    const now = new Date().toISOString()

    // Successful submission
    let r = await handleLeadSubmission({
      db: db as unknown as D1Database,
      body: validLead,
      secret,
      ip,
      now,
      fetchFn: mockFetchSuccess,
    })
    expect(r.status).toBe(201)

    // 4 more successes
    for (let i = 0; i < 4; i++) {
      r = await handleLeadSubmission({
        db: db as unknown as D1Database,
        body: validLead,
        secret,
        ip,
        now,
        fetchFn: mockFetchSuccess,
      })
      expect(r.status).toBe(201)
    }
    expect(db.inserts).toHaveLength(5)

    // 6th should be rate limited
    r = await handleLeadSubmission({
      db: db as unknown as D1Database,
      body: validLead,
      secret,
      ip,
      now,
      fetchFn: mockFetchSuccess,
    })
    expect(r.status).toBe(429)

    // Different IP should still work
    r = await handleLeadSubmission({
      db: db as unknown as D1Database,
      body: validLead,
      secret,
      ip: "5.6.7.8",
      now,
      fetchFn: mockFetchSuccess,
    })
    expect(r.status).toBe(201)
  })

  it("Turnstile failure via handleLeadSubmission", async () => {
    const db = makeMockDb()
    const r = await handleLeadSubmission({
      db: db as unknown as D1Database,
      body: validLead,
      secret: "test-secret",
      ip: "1.2.3.4",
      now: new Date().toISOString(),
      fetchFn: mockFetchFailure,
    })
    expect(r.status).toBe(400)
    expect(db.inserts).toHaveLength(0)
  })
})

