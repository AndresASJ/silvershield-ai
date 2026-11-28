import { z } from "zod";
import playbookJson from "../../docs/kb/scam-playbook.json" with { type: "json" };

// docs/kb/scam-playbook.json is the only place the app's phone numbers and links come from (P4).

const Contact = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().optional(),
  url: z.url().optional(),
  hours: z.string().optional(),
  use: z.string(),
  kb: z.string(),
  source: z.url(),
});
export type Contact = z.infer<typeof Contact>;

const Playbook = z.object({
  version: z.literal(1),
  contacts: z.array(Contact),
});

export const playbook = Playbook.parse(playbookJson);

export function contact(id: string): Contact {
  const found = playbook.contacts.find((c) => c.id === id);
  if (!found) throw new Error(`scam-playbook.json has no contact "${id}"`);
  return found;
}
