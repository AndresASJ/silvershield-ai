"use client";

import { useState, type FormEvent } from "react";
import { fallbackAdvice } from "@/lib/advice";
import { GuidanceResponse, Onboarding, type Contact, type Risk } from "@/lib/guidance";

type State =
  | { kind: "editing" }
  | { kind: "checking" }
  | { kind: "answered"; guidance: GuidanceResponse };

const RISK_HEADLINE: Record<Risk, string> = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};

export function GuidanceForm() {
  const [helperName, setHelperName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<State>({ kind: "editing" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const onboarding = Onboarding.safeParse({ helperName });
    if (!onboarding.success) {
      setNameError(onboarding.error.issues[0].message);
      return;
    }
    setNameError(null);
    setState({ kind: "checking" });
    let guidance: GuidanceResponse | undefined;
    try {
      const res = await fetch("/api/guidance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ onboarding: onboarding.data, message }),
      });
      const parsed = GuidanceResponse.safeParse(await res.json());
      if (parsed.success) guidance = parsed.data;
    } catch {
      // Network error or a body that isn't JSON: same safe advice as any other failure.
    }
    setState({
      kind: "answered",
      guidance: guidance ?? { source: "fallback", reason: "ai_error", ...fallbackAdvice("ai_error", onboarding.data.helperName) },
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <label className="flex flex-col gap-2">
          <span>Someone you trust, like a son, daughter or friend (you can skip this)</span>
          <input
            className="field"
            value={helperName}
            onChange={(e) => setHelperName(e.target.value)}
            maxLength={40}
            aria-invalid={nameError !== null}
            aria-describedby={nameError ? "helper-name-error" : undefined}
          />
          {nameError && <span id="helper-name-error">{nameError}</span>}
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

      <section aria-live="polite">{state.kind === "answered" && <Answer guidance={state.guidance} />}</section>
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
      {guidance.helperLine && <p>{guidance.helperLine}</p>}
      {guidance.contacts.length > 0 && (
        <ul className="flex flex-col gap-3">
          {guidance.contacts.map((contact) => (
            <ContactItem key={contact.id} contact={contact} />
          ))}
        </ul>
      )}
    </div>
  );
}

// Plain text on purpose: no links until tap-to-call (E2) builds them from vetted records only.
function ContactItem({ contact }: { contact: Contact }) {
  const reach = contact.phone ?? contact.url?.replace(/^https?:\/\/(www\.)?/, "");
  return (
    <li className="flex flex-col">
      <span className="font-semibold">{contact.name}</span>
      {reach && <span>{reach}</span>}
      {contact.hours && <span>{contact.hours}</span>}
      <span>{contact.use}</span>
    </li>
  );
}
