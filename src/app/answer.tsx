import type { Contact, GuidanceResponse, Risk } from "@/lib/guidance";

// Compact answer A (docs/research/prototypes/refinement/app.html guidance(), "compact"; plan D2).
// The verdict is always written out in words, so the band color is never the only signal.
const RISK_HEADING: Record<Risk, string> = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};

// A fallback makes no risk claim, so its heading has no risk word (plan D2, region copy in the contract).
const FALLBACK_HEADING = "We couldn't check this message just now.";
const REGION_HEADING = "We couldn't check this message here.";

export function Answer({ guidance, onAgain }: { guidance: GuidanceResponse; onAgain: () => void }) {
  const ai = guidance.source === "ai";
  const tone = ai ? guidance.risk : "none";
  const heading = ai ? RISK_HEADING[guidance.risk] : guidance.reason === "region" ? REGION_HEADING : FALLBACK_HEADING;
  // On a fallback, "What it is" becomes the line under the heading. The text comes from
  // fallbackAdvice() (src/lib/advice.ts), shared with the server; the part the heading
  // already says isn't repeated.
  const sub = ai ? null : guidance.whatItIs.startsWith(heading) ? guidance.whatItIs.slice(heading.length).trim() : guidance.whatItIs;
  const whoCanHelp = guidance.helperLine !== null || guidance.contacts.length > 0;

  return (
    <div className="answer">
      <div className={`a-verdict tone-${tone}`}>
        <h1 id="step-heading" tabIndex={-1}>
          {heading}
        </h1>
        {sub && <p className="a-sub">{sub}</p>}
      </div>
      {ai && (
        <section className="a-section" aria-labelledby="a-what">
          <h2 id="a-what">What it is</h2>
          <p>{guidance.whatItIs}</p>
        </section>
      )}
      <section className={`a-section tone-${tone}`} aria-labelledby="a-now">
        <h2 id="a-now">What to do now</h2>
        <p className="a-action">{guidance.nextStep}</p>
      </section>
      {guidance.moreSteps.length > 0 && (
        <section className="a-section" aria-labelledby="a-then">
          <h2 id="a-then">Then</h2>
          <ol>
            {guidance.moreSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}
      {whoCanHelp && (
        <section className="a-section" aria-labelledby="a-help">
          <h2 id="a-help">Who can help</h2>
          {guidance.helperLine && <p className="helper-line">{guidance.helperLine}</p>}
          {guidance.contacts.length > 0 && (
            <ul className="contacts">
              {guidance.contacts.map((contact) => (
                <ContactItem key={contact.id} contact={contact} />
              ))}
            </ul>
          )}
        </section>
      )}
      <p className="thanks">You did the right thing by checking.</p>
      <button type="button" className="btn secondary" onClick={onAgain}>
        Check another message
      </button>
    </div>
  );
}

// Plain text on purpose: no links until tap-to-call (E2) builds them from vetted records only.
function ContactItem({ contact }: { contact: Contact }) {
  const reach = contact.phone ?? contact.url?.replace(/^https?:\/\/(www\.)?/, "");
  return (
    <li>
      <span className="name">{contact.name}</span>
      {reach && <span className="how">{reach}</span>}
      {contact.hours && <span className="use">{contact.hours}</span>}
      <span className="use">{contact.use}</span>
    </li>
  );
}
