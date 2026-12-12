/**
 * Second line of defence in the cloud. The primary scrubber is the AST scrubber
 * in the connector. This guard rejects payloads that obviously still hold values.
 * It cannot prove a payload is free of personal data.
 */
export type GuardFinding = "ssn" | "card_number" | "email" | "string_literal";

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}

export function findPii(text: string, opts: { isSql?: boolean } = {}): GuardFinding[] {
  const found = new Set<GuardFinding>();
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) found.add("ssn");
  for (const m of text.matchAll(/\b\d(?:[ -]?\d){12,18}\b/g)) {
    if (luhn(m[0].replace(/[ -]/g, ""))) found.add("card_number");
  }
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text)) found.add("email");
  if (opts.isSql && /'(?:[^']|'')*'/.test(text)) found.add("string_literal");
  return [...found];
}
