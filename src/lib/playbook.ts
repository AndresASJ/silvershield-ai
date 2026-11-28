import { z } from "zod";
import playbookJson from "../../docs/kb/scam-playbook.json" with { type: "json" };
import { ContactKind, ScamType, type Contact } from "./guidance.ts";

// docs/kb/scam-playbook.json is the only place the app's advice, phone numbers and links come from (D7, P4).

const PlaybookContact = z.object({
  id: z.string(),
  kind: ContactKind,
  name: z.string(),
  phone: z.string().optional(),
  url: z.url().optional(),
  hours: z.string().optional(),
  use: z.string(),
  kb: z.string(),
  source: z.url(),
});
type PlaybookContact = z.infer<typeof PlaybookContact>;

const PlaybookType = z.object({
  id: ScamType,
  name: z.string(),
  signs: z.array(z.string()).min(1),
  steps: z.array(z.string()).min(1),
  ifActed: z.array(z.string()),
  contacts: z.array(z.string()),
  sources: z.array(z.string()).min(1),
});
export type PlaybookType = z.infer<typeof PlaybookType>;

const Playbook = z
  .object({ version: z.literal(1), contacts: z.array(PlaybookContact), types: z.array(PlaybookType) })
  .superRefine((book, ctx) => {
    const missing = ScamType.options.filter((id) => !book.types.some((t) => t.id === id));
    if (missing.length) ctx.addIssue({ code: "custom", message: `no playbook entry for: ${missing.join(", ")}` });
    const contactIds = new Set(book.contacts.map((c) => c.id));
    const unknown = book.types.flatMap((t) => t.contacts).filter((id) => !contactIds.has(id));
    if (unknown.length) ctx.addIssue({ code: "custom", message: `unknown contact ids: ${unknown.join(", ")}` });
    // The kind says how a contact is used, so it must have the field that use needs.
    const unusable = book.contacts.filter((c) => (c.kind === "website" ? !c.url : !c.phone));
    if (unusable.length) ctx.addIssue({ code: "custom", message: `contacts missing a phone or url for their kind: ${unusable.map((c) => c.id).join(", ")}` });
  });

export const playbook = Playbook.parse(playbookJson);

// What a response carries for a contact: the record without its KB pointer and source.
function project({ id, kind, name, phone, url, hours, use }: PlaybookContact): Contact {
  return { id, kind, name, ...(phone && { phone }), ...(url && { url }), ...(hours && { hours }), use };
}

export function contactRecord(id: string): Contact {
  const found = playbook.contacts.find((c) => c.id === id);
  if (!found) throw new Error(`scam-playbook.json has no contact "${id}"`);
  return project(found);
}

export function playbookType(id: ScamType): PlaybookType {
  const found = playbook.types.find((t) => t.id === id);
  if (!found) throw new Error(`scam-playbook.json has no type "${id}"`);
  return found;
}
