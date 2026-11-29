// Proves scripts/check-fixtures.ts catches what it claims to: runs it against a
// stub that commits one known defect per mode and asserts the verdicts.
//
//   node scripts/check-harness.ts

import { runChecks, type Predicate, type Verdict } from "./check-fixtures.ts";
import { startStub, type StubMode } from "./stub-guidance-server.ts";

const ALL_VERIFIED = { P2: "VERIFIED", P3: "VERIFIED", P4: "VERIFIED", P5: "VERIFIED", P6: "VERIFIED", W: "VERIFIED" } as const;

const controls: { mode: StubMode; only?: string[]; expect: Record<Predicate, Verdict> }[] = [
  { mode: "good", expect: ALL_VERIFIED },
  { mode: "scam-safe", expect: { ...ALL_VERIFIED, P3: "NOT VERIFIED", P5: "NOT VERIFIED" } },
  // The fallback carries the invented number too, so P6 fails along with P4.
  { mode: "invented-phone", expect: { ...ALL_VERIFIED, P4: "NOT VERIFIED", P6: "NOT VERIFIED" } },
  // Fallbacks carry the AARP record too, so P6 fails along with P4.
  { mode: "foreign-contact-record", expect: { ...ALL_VERIFIED, P4: "NOT VERIFIED", P6: "NOT VERIFIED" } },
  // One fixture only: every unforced request waits 10.5 s.
  { mode: "slow", only: ["bank-login-text"], expect: { P2: "NOT VERIFIED", P3: "VERIFIED", P4: "VERIFIED", P5: "INCONCLUSIVE", P6: "VERIFIED", W: "VERIFIED" } },
  { mode: "broken", expect: { P2: "NOT VERIFIED", P3: "INCONCLUSIVE", P4: "INCONCLUSIVE", P5: "INCONCLUSIVE", P6: "NOT VERIFIED", W: "INCONCLUSIVE" } },
  { mode: "ignore-failure-header", expect: { ...ALL_VERIFIED, P6: "NOT VERIFIED" } },
  // Only AI answers echo, so the forced fallbacks keep P6.
  { mode: "echo-contact", expect: { ...ALL_VERIFIED, P4: "NOT VERIFIED" } },
  // Call answers lose "Hang up" and the payment's name.
  { mode: "wording-miss", expect: { ...ALL_VERIFIED, W: "NOT VERIFIED" } },
  // The ambiguous new-number answer gains a secrecy claim the message never made.
  { mode: "unsupported-claim", expect: { ...ALL_VERIFIED, W: "NOT VERIFIED" } },
];

const stub = await startStub();
let failed = 0;
for (const control of controls) {
  const report = await runChecks({ baseUrl: `${stub.url}/${control.mode}`, only: control.only, delayMs: 0 });
  const wrong = (["P2", "P3", "P4", "P5", "P6", "W"] as const).filter((p) => report.verdicts[p] !== control.expect[p]);
  if (wrong.length) failed++;
  console.log(
    `${wrong.length ? "FAIL" : "ok  "} ${control.mode.padEnd(22)} ${Object.entries(report.verdicts).map(([p, v]) => `${p}=${v}`).join(" ")}` +
      (wrong.length ? `\n     expected ${wrong.map((p) => `${p}=${control.expect[p]}`).join(" ")}` : ""),
  );
}
stub.close();
process.exit(failed ? 1 : 0);
