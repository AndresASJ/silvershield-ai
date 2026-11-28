// U7 spike: one contact-like detector, three policies (mask before Gemini, display guard, share note). Throwaway evidence, not app code.
// Run from the repo root: node docs/research/u7/contact-spike.mjs   (local files only, no network, no Gemini call)
// Revised after plan review round 1 (S1-01, S1-05, S1-06): detection sets aside dollar amounts only; masking also keeps
// comma-grouped amounts and whole web addresses; the helper-name pattern has no period.
import { readFileSync } from "node:fs";
const R = new URL("../../../", import.meta.url).pathname;
const playbook = JSON.parse(readFileSync(R + "docs/kb/scam-playbook.json", "utf8"));
const DOLLAR = /\$\s?\d[\d,]*(?:\.\d+)?/g;
const GROUPED = /\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g;
const DIGITS = /[+(]?\d[\d\s().-]*\d/g;
const HOST = /(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}\S*/giu;
const MARKER = /\[(?:phone number|number)\]/gi;
const blank = (t, re, ch = " ") => t.replace(re, (m) => ch.repeat(m.length));

// Detection (guard, P4, share note): only dollar amounts are set aside.
function spans(text) {
  const out = [];
  for (const m of blank(text, DOLLAR).matchAll(DIGITS)) {
    const d = m[0].replace(/\D/g, "");
    if (d.length >= 3) out.push({ kind: "digits", text: m[0].trim(), digits: d });
  }
  for (const m of text.matchAll(HOST)) {
    const host = m[0].toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0].replace(/[.,;:)]+$/, "");
    out.push({ kind: "host", text: m[0], host });
  }
  for (const m of text.matchAll(MARKER)) out.push({ kind: "marker", text: m[0] });
  return out;
}
const vettedDigits = new Set(playbook.contacts.filter((c) => c.phone).map((c) => c.phone.replace(/\D/g, "")));
const vettedHosts = new Set(playbook.contacts.filter((c) => c.url).map((c) => new URL(c.url).host.replace(/^www\./, "")));
const unvetted = (t) =>
  spans(t).filter((s) => s.kind === "marker" || (s.kind === "digits" ? !vettedDigits.has(s.digits.replace(/^1(?=\d{10}$)/, "")) : !vettedHosts.has(s.host)));
const anyContact = (t) => spans(t).length > 0;

// Masking (what Gemini sees): whole web addresses, dollar amounts and comma-grouped amounts are kept; other digit runs become markers.
function mask(t) {
  const kept = blank(blank(blank(t, HOST, "\u0000"), DOLLAR, "\u0000"), GROUPED, "\u0000");
  let out = "";
  let last = 0;
  for (const m of kept.matchAll(DIGITS)) {
    const d = m[0].replace(/\D/g, "");
    if (d.length < 3) continue;
    const lead = m[0].match(/^\s*/)[0].length;
    out += t.slice(last, m.index + lead) + (d.length >= 10 && d.length <= 11 ? "[phone number]" : "[number]");
    last = m.index + m[0].trimEnd().length;
  }
  return out + t.slice(last);
}

const NAME = /^[\p{L}\p{M}][\p{L}\p{M}' -]*$/u;

console.log("vetted", [...vettedDigits], [...vettedHosts]);
const fx = JSON.parse(readFileSync(R + "fixtures/messages.json", "utf8")).messages;
for (const f of fx) {
  const m = mask(f.message);
  if (m !== f.message) console.log(`MASK ${f.id}: ${m.replace(/\n/g, " ⏎ ").slice(0, 260)}`);
}
const runs = ["u3-production-lookup", "u3-C-lookup-onecall-run1", "u3-C-lookup-onecall-run2", "u3-wording-production"];
let n = 0;
const trips = [];
const shareFixed = [];
for (const r of runs)
  for (const row of JSON.parse(readFileSync(R + `fixtures/runs/${r}.json`, "utf8")).rows) {
    const b = row.reply?.body;
    if (!b || b.source !== "ai") continue;
    n++;
    for (const [k, v] of [["whatItIs", b.whatItIs], ["nextStep", b.nextStep], ...b.moreSteps.map((s, i) => [`moreSteps${i}`, s])]) {
      const u = unvetted(v);
      if (u.length) trips.push(`${r}/${row.id}/${k}: ${u.map((s) => s.text)}`);
    }
    if (anyContact(`${b.whatItIs}\n${b.nextStep}`)) shareFixed.push(`${r}/${row.id}`);
  }
console.log(`saved AI answers ${n}; guard trips ${trips.length}; share note fixed form ${shareFixed.length}`);
trips.forEach((t) => console.log("  " + t));

console.log("\nguard (unvetted) and share (anyContact):");
const cases = [
  "Call +44 20 7946 0018.", "Text your sign-in code to 12345.", "Open https://пример.рф.", "Don't call 1-888-555-0142.",
  "Go to chase-secure-verify.com/login.", "Forward the text to 7726, then delete it.", "Call the AARP helpline at 877-908-3360.",
  "Report it at ic3.gov with details.", "Go to IdentityTheft.gov for the steps.", "Don't call [phone number].",
  "They asked for $3,000 in gift cards.", "They asked for 3,000 in gift cards.", "Text your code to 12,345.", "Forward to 7,726.",
  "Call back after the 10 a.m. meeting.", "Pickup by Dec 6.", "Your code is 482913.", "Call 911 if you are in danger.",
  "eight seven seven, nine zero eight", "chase-secure-verify dot com",
];
for (const c of cases) console.log(`${unvetted(c).length ? "TRIP" : "pass"}  share=${anyContact(c) ? "fixed" : "full "}  ${c}`);

console.log("\nmasking:");
for (const c of ["See https://bank123456.com/login/482913?id=55512 now, code 482913.", "Pay 3,000 or $1,500 by 11/27; call 1-877-555-0113.", "Order #GS-88213-07."])
  console.log(`  ${c}\n  -> ${mask(c)}`);

console.log("\nhelper name pattern:");
for (const c of ["Maria", "María José", "O'Neil", "Anne-Marie", "maria.com", "chase.com", "Maria 555-0100", "J. R.", "<b>"])
  console.log(`  ${NAME.test(c) ? "accept" : "reject"}  ${c}`);
