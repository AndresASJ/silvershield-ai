import type { Contact, GuidanceResponse, Risk } from "@/lib/guidance";

// The skeleton answer, moved unchanged from the old guidance-form.tsx so answers keep working.
// B9 replaces this file with compact answer A.
const RISK_HEADLINE: Record<Risk, string> = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};

export function Answer({ guidance }: { guidance: GuidanceResponse }) {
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
