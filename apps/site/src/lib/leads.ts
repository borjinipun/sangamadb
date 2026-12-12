// Lead submission logic (spec: apps/landing.md Lead form and POST /api/leads)
import { leadSchema } from "@sangama/contracts"
import { verifyTurnstile } from "./turnstile"

export interface LeadInput {
  name: string
  email: string
  company: string
  instanceCount: number
  message?: string
  consent: true
  turnstileToken: string
}

const MAX_BODY_BYTES = 10 * 1024
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000

// In-memory rate limiter: 5 per hour per IP.
// Production should use Cloudflare Workers rate limiting or a WAF rule instead.
const hitsByIp = new Map<string, number[]>()

export function rateLimitCheck(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const hits = (hitsByIp.get(ip) ?? []).filter((t) => t > windowStart)
  if (hits.length >= RATE_LIMIT_MAX) return false
  hits.push(now)
  hitsByIp.set(ip, hits)
  return true
}

export function resetRateLimit(): void {
  hitsByIp.clear()
}

export interface LeadOutcome {
  status: number
  json: { ok?: boolean; error?: string; issues?: unknown }
}

export async function submitLead(
  db: D1Database,
  input: LeadInput,
  now: string
): Promise<void> {
  const id = crypto.randomUUID()
  await db
    .prepare(
      "INSERT INTO leads (id, name, email, company, instance_count, message, consent_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)"
    )
    .bind(
      id,
      input.name,
      input.email,
      input.company,
      input.instanceCount,
      input.message ?? null,
      now,
      now
    )
    .run()
}

export async function handleLeadSubmission({
  db,
  body,
  secret,
  ip,
  now,
  fetchFn,
}: {
  db: D1Database
  body: unknown
  secret: string | undefined
  ip: string
  now: string
  fetchFn: typeof fetch
}): Promise<LeadOutcome> {
  // 1. Body size <= 10 KB
  const bodyBytes = new TextEncoder().encode(JSON.stringify(body)).length
  if (bodyBytes > MAX_BODY_BYTES) {
    return { status: 413, json: { error: "body too large" } }
  }

  // 2. Parse + validate with leadSchema
  const parsed = leadSchema.safeParse(body)
  if (!parsed.success) {
    return {
      status: 400,
      json: { error: "validation failed", issues: parsed.error.issues },
    }
  }

  const input = parsed.data as LeadInput

  // 3. Verify Turnstile
  if (!secret) {
    return { status: 400, json: { error: "turnstile not configured" } }
  }
  const ok = await verifyTurnstile(secret, input.turnstileToken, fetchFn)
  if (!ok) {
    return { status: 400, json: { error: "turnstile verification failed" } }
  }

  // 4. Rate limit 5 per hour per IP
  if (!rateLimitCheck(ip)) {
    return { status: 429, json: { error: "rate limited" } }
  }

  // 5. Insert into leads -> 201
  await submitLead(db, input, now)

  return { status: 201, json: { ok: true } }
}
