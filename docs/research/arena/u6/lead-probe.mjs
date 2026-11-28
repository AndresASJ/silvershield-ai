// U6 synthesis probe for extra 1's contact rule (extras.md). Throwaway evidence, not app code.
// Run from the repo root: node docs/research/arena/u6/lead-probe.mjs
// Reads local files only. No network, no Gemini call.
import { readFileSync } from "node:fs";

// The P4 checker's regexes, copied from scripts/check-fixtures.ts.
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
const HOST = /\b(?:https?:\/\/)?((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})\b/gi;

// The broader rule: after removing dollar amounts, any run of 3+ digits (spaces, dots, dashes, parentheses
// and plus ignored; commas break it), or a scheme, www., or a dotted name ending in 2+ letters in any script.
// Vetted contacts are not exempt: the note carries no contacts, so 7726 and 877-908-3360 trip it too.
const MONEY = /\$\s?\d[\d,]*(?:\.\d+)?/g;
const ANY_DIGITS = /[+(]?\d[\d\s().-]*\d/g;
const ANY_HOST = /(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/iu;
const anyContact = (t) =>
  [...t.replace(MONEY, " ").matchAll(ANY_DIGITS)].some((m) => m[0].replace(/\D/g, "").length >= 3) ||
  ANY_HOST.test(t);

const cases = [
  ["Call +44 20 7946 0018.", true],
  ["Text your sign-in code to 12345.", true],
  ["Open https://пример.рф.", true],
  ["Call 1-888-555-0142 back.", true],
  ["Go to chase-secure-verify.com/login now.", true],
  ["Your code is 48213 and the 10 a.m. call", true],
  ["Call the AARP helpline at 877-908-3360.", true],
  ["Forward the text to 7726 (SPAM).", true],
  ["Text STOP to 1234.", true],
  ["Call 911 if you are in danger.", true],
  ["They said to pay 3,000 in gift cards.", true],
  ["Someone pretending to be your grandson asks for $3,000 in gift cards.", false],
  ["Don't buy the gift cards. A real government office will never ask for them.", false],
  ["Hang up. Then call your grandson on the number you already have for him.", false],
  ["They asked for $10,000 by wire.", false],
  ["U.S. Marshals said a.m. was fine", false],
  ["Your Target gift card balance is $25.00.", false],
  ["Call back after the 10 a.m. meeting.", false],
];
let ok = 0;
for (const [text, want] of cases) {
  const got = anyContact(text);
  const checker = (text.match(PHONE) ?? []).length + (text.match(HOST) ?? []).length;
  ok += got === want;
  console.log(`${got === want ? "ok  " : "FAIL"} rule=${got} checker=${checker}  ${text}`);
}
console.log(`cases ${ok}/${cases.length}`);

// How often the rule would thin a real note: whatItIs and nextStep of saved AI answers.
const runs = [
  "fixtures/runs/u3-production-lookup.json",
  "fixtures/runs/u3-C-lookup-onecall-run1.json",
  "fixtures/runs/u3-C-lookup-onecall-run2.json",
  "fixtures/runs/u3-wording-production.json",
];
let total = 0;
for (const f of runs) {
  const rows = JSON.parse(readFileSync(f, "utf8")).rows;
  let ai = 0;
  const fixed = [];
  const echoed = [];
  for (const row of rows) {
    const body = row.reply?.body;
    if (!body || body.source !== "ai") continue;
    ai++;
    if (anyContact([body.whatItIs, body.nextStep].join("\n"))) fixed.push(row.id);
    if ((row.contacts?.echoed ?? []).length) echoed.push(row.id);
  }
  total += ai;
  console.log(`${f}: ai answers ${ai}, fixed note ${fixed.length} [${fixed}], echoed contact ${echoed.length} [${echoed}]`);
}
console.log(`saved ai answers ${total}`);
if (ok !== cases.length) process.exit(1);
