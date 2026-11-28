"use client";

import type { FormEvent } from "react";

export const EMPTY_MESSAGE_ERROR = "Paste the message, or tell us what happened, first.";

// Step 2, the tightened paste screen (app.html screen2() with paste "tight"): the heading labels
// the box, and there is no on-screen notice (Andres, 2026-11-28; the README discloses instead).
export function PasteStep({
  message,
  helperName,
  error,
  checking,
  onMessage,
  onSubmit,
  onBack,
  onChange,
}: {
  message: string;
  helperName: string | undefined;
  error: boolean;
  checking: boolean;
  onMessage: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  onChange: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checking) onSubmit();
  }

  return (
    <form onSubmit={submit} noValidate className="paste">
      <h1 id="step-heading" tabIndex={-1}>
        What happened?
      </h1>
      <div className="field">
        <p className="hint" id="msg-hint">
          Paste the text or email, or tell us in your own words. For a call, write what the caller said.
        </p>
        <textarea
          id="msg"
          rows={4}
          maxLength={5000}
          value={message}
          readOnly={checking}
          onChange={(e) => onMessage(e.target.value)}
          aria-labelledby="step-heading"
          aria-describedby={error ? "msg-hint msg-error" : "msg-hint"}
          aria-invalid={error}
        />
        {error && (
          <p className="error" id="msg-error">
            {EMPTY_MESSAGE_ERROR}
          </p>
        )}
      </div>
      {helperName && (
        <div className="reminder">
          <p>We&apos;ll remind you to talk to {helperName}.</p>
          <button type="button" className="link" onClick={onChange} aria-disabled={checking || undefined}>
            Change
          </button>
        </div>
      )}
      {/* aria-disabled rather than disabled while checking, so keyboard focus stays on the button. */}
      <button type="submit" className="btn primary" aria-disabled={checking || undefined}>
        {checking ? "Checking your message…" : "Get guidance"}
      </button>
      <button type="button" className="btn secondary" onClick={onBack} aria-disabled={checking || undefined}>
        Back
      </button>
      <p className="sr-only" role="status">
        {checking ? "Checking your message…" : ""}
      </p>
    </form>
  );
}
