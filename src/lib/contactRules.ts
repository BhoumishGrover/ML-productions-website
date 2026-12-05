/*
  contactRules.ts: the contact form's rules, in one place.

  Both sides use the same check:
  - the browser (ContactForm.tsx), to light up a wrong field straight away
  - the server (app/api/contact/route.ts), because anyone can skip the
    browser and post to the server directly

  Email format: "something@something.something" with no spaces (see EMAIL).
  That catches typos like a missing @ or a missing ".com". It can't prove
  the address really exists; only a reply can. The full official email
  rules are so loose that stricter patterns end up refusing real addresses.

  Messages shown to visitors are in content/site.ts (SITE.form.errors).
*/
import { SITE } from "@/content/site";

export const LIMITS = { name: 100, email: 200, company: 120, topic: 120, message: 5000 };

/** something@something.something, no spaces. */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldName = "name" | "email" | "subject" | "topic" | "message";
export type FieldErrors = Partial<Record<FieldName, string>>;

/** The label used for "Something else", which needs a typed subject. */
export const OTHER = SITE.form.subjects.find((s) => s.tag === "Other")!.label;

/** Checks the (already trimmed) fields. Returns one message per wrong field; empty when all is well. */
export function checkFields(f: Record<FieldName, string>): FieldErrors {
  const e = SITE.form.errors;
  const out: FieldErrors = {};
  if (!f.name) out.name = e.name;
  if (!f.email) out.email = e.emailMissing;
  else if (!EMAIL.test(f.email)) out.email = e.email;
  if (!SITE.form.subjects.some((s) => s.label === f.subject)) out.subject = e.subject;
  else if (f.subject === OTHER && !f.topic) out.topic = e.topic;
  if (f.message.length < 2) out.message = e.message;
  return out;
}
