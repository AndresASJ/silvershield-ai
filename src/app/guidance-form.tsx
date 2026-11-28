"use client";

import { useState, type FormEvent } from "react";
import { GuidanceResponse, type Risk } from "@/lib/guidance";

type State =
  | { kind: "editing" }
  | { kind: "checking" }
  | { kind: "answered"; guidance: GuidanceResponse }
  | { kind: "unreachable" };

const RISK_HEADLINE: Record<Risk, string> = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};

export function GuidanceForm() {
  const [firstName, setFirstName] = useState("");
  const [helperName, setHelperName] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<State>({ kind: "editing" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ kind: "checking" });
    try {
      const res = await fetch("/api/guidance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ onboarding: { firstName, helperName }, message }),
      });
      const parsed = GuidanceResponse.safeParse(await res.json());
      setState(parsed.success ? { kind: "answered", guidance: parsed.data } : { kind: "unreachable" });
    } catch {
      setState({ kind: "unreachable" });
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={submit} className="flex flex-col gap-6">
        <label className="flex flex-col gap-2">
          <span>Your first name (you can skip this)</span>
          <input className="field" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
        </label>
        <label className="flex flex-col gap-2">
          <span>Someone you trust, like a son, daughter or friend (you can skip this)</span>
          <input className="field" value={helperName} onChange={(e) => setHelperName(e.target.value)} />
        </label>
        <label className="flex flex-col gap-2">
          <span>Paste the message here, or describe it in your own words</span>
          <textarea
            className="field min-h-48"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            maxLength={5000}
          />
        </label>
        <button type="submit" className="button" disabled={state.kind === "checking" || message.trim() === ""}>
          {state.kind === "checking" ? "Checking…" : "Get guidance"}
        </button>
      </form>

      <section aria-live="polite">
        {state.kind === "answered" && <Answer guidance={state.guidance} />}
        {state.kind === "unreachable" && (
          <div className="card">
            <p>We couldn&apos;t reach Second Look just now.</p>
            <p className="font-semibold">Don&apos;t reply, don&apos;t click any link, and don&apos;t send money until you&apos;ve talked to someone you trust.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Answer({ guidance }: { guidance: GuidanceResponse }) {
  return (
    <div className="card flex flex-col gap-4">
      {guidance.source === "ai" && <h2 className="text-2xl font-semibold">{RISK_HEADLINE[guidance.risk]}</h2>}
      <p>{guidance.whatItIs}</p>
      <p className="text-xl font-semibold">{guidance.nextStep}</p>
      {guidance.moreSteps.length > 0 && (
        <ul className="list-disc pl-6 flex flex-col gap-2">
          {guidance.moreSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      )}
      <p>{guidance.whoCanHelp}</p>
    </div>
  );
}
