import { playbook } from "./playbook.ts";

// The one detector for phone numbers, short codes and web addresses (docs/plan.md section 4,
// "Model output guard and P4"). The server's output guard, P4 in scripts/check-fixtures.ts
// and the share note all use it. Pure, so the page and plain-Node scripts can load it.

// Dollar amounts are the only digits set aside: "$3,000" is evidence, not a contact.
const DOLLAR = /\$\s?\d[\d,]*(?:\.\d+)?/g;
// A run of digits with the separators phone numbers use. Commas aren't separators, so the
// run after a comma counts on its own: "12,345" yields "345", and a bare "3,000" is flagged.
const DIGITS = /[+(]?\d[\d\s().-]*\d/g;
// A scheme, "www.", or a dotted name ending in two or more letters in any script.
const ADDRESS = /(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}\S*/giu;
// What masking (D4) puts in place of a number. Repeating one is repeating the number.
const MARKER = /\[(?:phone number|number)\]/gi;

export type ContactSpan =
  | { kind: "digits"; index: number; text: string; digits: string }
  | { kind: "address"; index: number; text: string; host: string }
  | { kind: "marker"; index: number; text: string };

function hostOf(address: string): string {
  return address
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/)[0]
    .replace(/[.,;:)]+$/, "");
}

// Every contact-like span in the text, in reading order.
export function spans(text: string): ContactSpan[] {
  const found: ContactSpan[] = [];
  const withoutDollars = text.replace(DOLLAR, (m) => " ".repeat(m.length));
  for (const m of withoutDollars.matchAll(DIGITS)) {
    const digits = m[0].replace(/\D/g, "");
    if (digits.length >= 3) found.push({ kind: "digits", index: m.index, text: m[0].trim(), digits });
  }
  for (const m of text.matchAll(ADDRESS)) found.push({ kind: "address", index: m.index, text: m[0], host: hostOf(m[0]) });
  for (const m of text.matchAll(MARKER)) found.push({ kind: "marker", index: m.index, text: m[0] });
  return found.sort((a, b) => a.index - b.index);
}

// US numbers are compared without the leading country code 1.
const nationalDigits = (digits: string) => digits.replace(/^1(?=\d{10}$)/, "");

const VETTED_DIGITS = new Set(playbook.contacts.flatMap((c) => (c.phone ? [nationalDigits(c.phone.replace(/\D/g, ""))] : [])));
const VETTED_HOSTS = new Set(playbook.contacts.flatMap((c) => (c.url ? [hostOf(c.url)] : [])));

function isVetted(span: ContactSpan): boolean {
  switch (span.kind) {
    case "digits":
      return VETTED_DIGITS.has(nationalDigits(span.digits));
    case "address":
      return VETTED_HOSTS.has(span.host);
    case "marker":
      return false;
    default: {
      const _exhaustive: never = span;
      throw new Error(`unknown span ${JSON.stringify(_exhaustive)}`);
    }
  }
}

// Spans that aren't one of the playbook's own contacts. "Forward the text to 7726" passes.
export function unvetted(text: string): ContactSpan[] {
  return spans(text).filter((span) => !isVetted(span));
}

// Any contact-like span at all, vetted or not.
export function anyContact(text: string): boolean {
  return spans(text).length > 0;
}

// Comma-grouped amounts ("3,000", "2,500,000.00") are evidence, so masking keeps them.
// The guard above still flags a bare one in model text.
const GROUPED = /\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g;

// What Gemini gets in place of the person's paste (D4): every digit run of 3 or more becomes
// "[phone number]" (10 or 11 digits) or "[number]". Whole web addresses, dollar amounts and
// comma-grouped amounts stay, because a look-alike domain or a "$1,500 fine" is the warning sign.
// Reduces the numbers that reach Google; names, emails and words still go. Not redaction.
export function maskForModel(text: string): string {
  // Same-length blanking keeps indexes aligned with `text`; "\0" stops a digit run.
  const kept = [ADDRESS, DOLLAR, GROUPED].reduce((t, re) => t.replace(re, (m) => "\0".repeat(m.length)), text);
  let out = "";
  let last = 0;
  for (const m of kept.matchAll(DIGITS)) {
    const count = m[0].replace(/\D/g, "").length;
    if (count < 3) continue;
    out += text.slice(last, m.index) + (count === 10 || count === 11 ? "[phone number]" : "[number]");
    last = m.index + m[0].length;
  }
  return out + text.slice(last);
}
