/**
 * Canonical JSON used for every hash and signature. The .NET connector must
 * produce byte-identical output (see test vector in test/contracts.test.ts).
 * Rules: object keys sorted by UTF-16 code unit, no whitespace, integers only,
 * undefined properties omitted.
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new Error("canonicalJson: integers only");
    return String(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    const keys = Object.keys(o).filter((k) => o[k] !== undefined).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(",")}}`;
  }
  throw new Error(`canonicalJson: unsupported type ${typeof value}`);
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const GENESIS_HASH = "0".repeat(64);

/** Hash of one ledger entry, chained to the previous entry of the same tenant. */
export const ledgerHash = (prevHash: string, body: Record<string, unknown>): Promise<string> =>
  sha256Hex(`${prevHash}\n${canonicalJson(body)}`);
