"use client";

import type { FormEvent } from "react";

// Step 1, onboarding B (docs/research/prototypes/refinement/app.html screen1()). The name is
// optional: Next with a blank field and Skip this both move on without one.
export function HelperStep({
  draft,
  error,
  onDraft,
  onNext,
  onSkip,
}: {
  draft: string;
  error: string | null;
  onDraft: (value: string) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onNext();
  }

  return (
    <>
      <h1 id="step-heading" tabIndex={-1}>
        Who would you call if a message felt wrong?
      </h1>
      <p>
        Second Look helps you check a message before you act on it. Scammers often say &quot;don&apos;t tell
        anyone&quot;, so it helps to name someone now.
      </p>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="helper">
            Their first name <span className="optional">(you can skip this)</span>
          </label>
          <p className="hint" id="helper-hint">
            Like a son, daughter, friend or neighbor. Just a name, no phone number. We&apos;ll remind you to talk to
            them before you pay anything.
          </p>
          <input
            type="text"
            id="helper"
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={40}
            aria-invalid={error !== null}
            aria-describedby={error ? "helper-hint helper-error" : "helper-hint"}
          />
          {error && (
            <p className="error" id="helper-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="btn primary">
          Next
        </button>
        <button type="button" className="btn secondary" onClick={onSkip}>
          Skip this
        </button>
      </form>
      <p className="never">Second Look never asks for passwords, bank or card numbers, or your Social Security number.</p>
    </>
  );
}
