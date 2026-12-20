/*
  POST /api/contact: the contact form's handler. This is the site's only
  backend: the host runs it as a small serverless function each time
  someone presses "Send message" (see knowledgehunt.md part 1).

  What it does, in order:
  1. Reads the form and checks every field (length, email format, a
     subject from the list). The browser checks too, but anyone can skip
     the browser, so the server checks again.
  2. Honeypot: a hidden "website" field people never see. Bots fill in
     every field, so if it has a value we pretend it worked and drop it.
  3. Rate limit: at most 3 messages in 10 minutes and 10 a day from one
     visitor (lib/rateLimit.ts). If the counter is down, a weaker backup
     count in the server's memory takes over.
  4. Turnstile: asks Cloudflare whether the browser passed its invisible
     "are you a person?" check.
     "Something else" comes with the visitor's own subject ("topic").
  5. Sends the message to Michelle's inbox through Resend. "Reply-To" is
     the visitor's address, so she can just press Reply.
  6. Sends the visitor an automatic confirmation (wording from Sanity,
     Website text → Contact). It never copies their message, so a stranger's
     address typed into the form can't be sent anything harmful. If it
     fails, the enquiry still counts as sent.

  Secret settings (environment variables, kept on the host, never in code;
  see .env.example):
  - TURNSTILE_SECRET_KEY: Cloudflare Turnstile's secret key
  - RESEND_API_KEY: Resend's API key
  - CONTACT_TO: where messages go (her inbox)
  - CONTACT_FROM: the sender, e.g. "ML Productions website <website@her-domain>"
  - UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN: the rate limit's counter (without
    them the live site uses the weaker memory backup; locally there's no limit)

  While building locally (npm run dev) a missing setting is allowed: the
  message is printed in the terminal instead of emailed. On the live site a
  missing setting is an error, so nothing is silently lost.

  Resend is called with a plain fetch() to its API, so no extra package.
*/
import { SITE } from "@/content/site";
import { LIMITS, checkFields, type FieldErrors } from "@/lib/contactRules";
import { underRateLimit } from "@/lib/rateLimit";

const DEV = process.env.NODE_ENV !== "production";

type Fields = { name: string; email: string; company: string; subject: string; topic: string; message: string };

/** Turns anything into a trimmed string, at most `max` characters. */
function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** fields: which fields were wrong, so the form can mark them in red. */
function fail(status: number, error: string, fields?: FieldErrors) {
  return Response.json({ ok: false, error, fields }, { status });
}

async function passedTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (DEV) return true; // local building without keys
    throw new Error("TURNSTILE_SECRET_KEY is not set");
  }
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

async function sendEmail(f: Fields, tag: string) {
  // The subject line is built from what the visitor typed, so line breaks are removed.
  const subject = (f.topic ? `[${tag}] ${f.topic}, from ${f.name}` : `[${tag}] New enquiry from ${f.name}`).replace(/[\r\n]+/g, " ");
  const text = [
    `Name: ${f.name}`,
    `Email: ${f.email}`,
    `Company: ${f.company || "(not given)"}`,
    `About: ${f.topic || f.subject}`,
    "",
    f.message,
    "",
    "Sent from the contact form on the ML Productions website. Press Reply to answer.",
  ].join("\n");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM;
  if (!key || !to || !from) {
    if (DEV) {
      console.log(`\n[contact form, not emailed: Resend isn't set up]\nSubject: ${subject}\n${text}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY, CONTACT_TO or CONTACT_FROM is not set");
  }

  await resend({ from, to: [to], reply_to: f.email, subject, text });
}

/** One email through Resend's API. */
async function resend(email: object) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(email),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text()}`);
}

/** The visitor's confirmation email. Runs after the enquiry was sent. */
async function sendAutoReply(f: Fields) {
  const r = SITE.contact.autoReply;
  if (!r) return; // no wording in Sanity: don't send
  // A "name" that looks like a link or an address is left out, so the greeting can't carry one.
  const name = /[@/:\\]|www\.|\.[a-z]{2,}/i.test(f.name) ? "" : f.name;
  const fill = (s: string) => s.replace(/ ?\{name\}/g, name ? ` ${name}` : "");
  const subject = fill(r.subject).replace(/[\r\n]+/g, " ");
  const text = fill(r.body);
  if (!process.env.RESEND_API_KEY) {
    if (DEV) console.log(`\n[auto-reply, not emailed: Resend isn't set up]\nTo: ${f.email}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  await resend({
    from: process.env.CONTACT_FROM,
    to: [f.email],
    reply_to: process.env.CONTACT_TO, // her inbox, if the visitor replies
    subject,
    text,
    // The email standard's "this is automatic" mark, so other autoresponders don't answer it (no loops).
    headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail(400, "The form couldn't be read.");
  }

  // 2. Honeypot: a bot filled the hidden field. Say "sent", do nothing.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  // 1. Check the fields (same rules as the browser: lib/contactRules.ts).
  const f: Fields = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    company: clean(body.company, LIMITS.company),
    subject: clean(body.subject, 100),
    topic: clean(body.topic, LIMITS.topic),
    message: clean(body.message, LIMITS.message),
  };
  const wrong = checkFields(f);
  if (Object.keys(wrong).length) return fail(400, SITE.form.errors.summary, wrong);
  const choice = SITE.form.subjects.find((s) => s.label === f.subject)!;
  if (choice.tag !== "Other") f.topic = ""; // only "Something else" has a typed subject

  // The visitor's address: Netlify's header first, then the general ones.
  const ip =
    request.headers.get("x-nf-client-connection-ip") ??
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    null;

  // 3. Rate limit (Upstash, or a memory backup if Upstash is down).
  if (!(await underRateLimit(ip))) return fail(429, SITE.form.errors.tooMany);

  try {
    // 4. Turnstile.
    if (!(await passedTurnstile(clean(body.token, 4096), ip))) {
      return fail(400, "The spam check didn't pass. Please try again.");
    }
    // 5. Send.
    await sendEmail(f, choice.tag);
    // 6. Confirmation to the visitor; a failure here never undoes the sent enquiry.
    await sendAutoReply(f).catch((err) => console.error("[contact form] auto-reply failed (the enquiry was sent):", err));
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[contact form]", err);
    return fail(500, "The message couldn't be sent.");
  }
}
