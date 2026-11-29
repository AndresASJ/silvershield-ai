"use client";

import { useEffect, useRef, useState } from "react";
import { fallbackAdvice } from "@/lib/advice";
import { GuidanceResponse, Onboarding } from "@/lib/guidance";
import { Answer } from "./answer";
import { HelperStep } from "./helper-step";
import { Logo } from "./logo";
import { PasteStep } from "./paste-step";

type Step = "helper" | "paste" | "checking" | "answer";
// How the new step comes in. Set only by a tap or a key press, never on first load:
// "fwd" and "back" slide, "answer" fades in from 0.2 without moving.
type Enter = "fwd" | "back" | "answer" | null;
// What gets focus after the next render.
type Focus = "heading" | "helper" | null;

// Longer than the server's own 8 s Gemini timeout, so this fires only when the network or the
// function itself hangs.
const REQUEST_TIMEOUT_MS = 15_000;

const STEP_LINE: Partial<Record<Step, string>> = {
  helper: "Step 1 of 2",
  paste: "Step 2 of 2",
  checking: "Step 2 of 2",
};

// The flow lives in browser memory only (plan D1, D3): a reload starts at step 1 again.
export function SecondLook() {
  const [step, setStep] = useState<Step>("helper");
  const [draft, setDraft] = useState("");
  const [helperName, setHelperName] = useState<string | undefined>(undefined);
  const [nameError, setNameError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);
  const [guidance, setGuidance] = useState<GuidanceResponse | null>(null);
  const [enter, setEnter] = useState<Enter>(null);
  const focus = useRef<Focus>(null);

  useEffect(() => {
    const target = focus.current;
    focus.current = null;
    if (target === "heading") document.getElementById("step-heading")?.focus();
    if (target === "helper") document.getElementById("helper")?.focus();
  });

  function go(next: Step, direction: Enter, target: Focus) {
    focus.current = target;
    setEnter(direction);
    setStep(next);
  }

  function next() {
    const parsed = Onboarding.safeParse({ helperName: draft });
    if (!parsed.success) {
      setNameError(parsed.error.issues[0].message);
      document.getElementById("helper")?.focus();
      return;
    }
    setNameError(null);
    setHelperName(parsed.data.helperName);
    go("paste", "fwd", "heading");
  }

  function skip() {
    setDraft("");
    setNameError(null);
    setHelperName(undefined);
    go("paste", "fwd", "heading");
  }

  function back() {
    if (step === "checking") return;
    setMessageError(false);
    go("helper", "back", "heading");
  }

  function change() {
    if (step === "checking") return;
    setMessageError(false);
    go("helper", "back", "helper");
  }

  async function submit() {
    if (message.trim() === "") {
      setMessageError(true);
      document.getElementById("msg")?.focus();
      return;
    }
    setMessageError(false);
    setEnter(null);
    setStep("checking");
    setGuidance(await requestGuidance(message, helperName));
    go("answer", "answer", "heading");
  }

  // Check another message: an empty box, the helper name kept (plan D2).
  function again() {
    setMessage("");
    setGuidance(null);
    go("paste", "back", "heading");
  }

  const stepLine = STEP_LINE[step];

  return (
    <div
      className={enter ? `flow enter-${enter}` : "flow"}
      onAnimationEnd={(e) => e.target === e.currentTarget.firstElementChild && setEnter(null)}
    >
      {/* Keyed by screen, so each new step mounts fresh and its slide starts from the first frame. */}
      <div className="stage" key={step === "checking" ? "paste" : step}>
        <header className="top">
          <Logo />
          {stepLine && <p className="step">{stepLine}</p>}
        </header>
        {step === "helper" && (
          <HelperStep
            draft={draft}
            error={nameError}
            onDraft={setDraft}
            onNext={next}
            onSkip={skip}
          />
        )}
        {(step === "paste" || step === "checking") && (
          <PasteStep
            message={message}
            helperName={helperName}
            error={messageError}
            checking={step === "checking"}
            onMessage={setMessage}
            onSubmit={submit}
            onBack={back}
            onChange={change}
          />
        )}
        {step === "answer" && guidance && <Answer guidance={guidance} onAgain={again} />}
      </div>
    </div>
  );
}

// The browser's half of P6: a network error, a timeout, an edge 429, a body that isn't JSON or
// doesn't match the contract all get the same safe advice as the server's ai_error fallback,
// written by the same module. Nothing from a failed response is shown.
async function requestGuidance(message: string, helperName: string | undefined): Promise<GuidanceResponse> {
  try {
    const res = await fetch("/api/guidance", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ onboarding: helperName ? { helperName } : {}, message }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (res.ok) {
      const parsed = GuidanceResponse.safeParse(await res.json());
      if (parsed.success) return parsed.data;
    }
  } catch {
    // Falls through to the safe advice below.
  }
  return { source: "fallback", reason: "ai_error", ...fallbackAdvice("ai_error", helperName) };
}
