// Turnstile verification (spec: apps/landing.md Lead form and POST /api/leads)
export async function verifyTurnstile(
  secret: string,
  token: string,
  fetchFn: typeof fetch = fetch
): Promise<boolean> {
  const res = await fetchFn(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    }
  )
  const json = (await res.json()) as { success?: boolean }
  return json.success === true
}
