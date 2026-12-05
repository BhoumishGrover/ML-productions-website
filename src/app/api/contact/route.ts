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
  3. Turnstile: asks Cloudflare whether the browser passed its invisible
     "are you a person?" check.
  4. Sends the message to Michelle's inbox through Resend. "Reply-To" is
     the visitor's address, so she can just press Reply.

  Secret settings (environment variables, kept on the host, never in code;
  see .env.example):
  - TURNSTILE_SECRET_KEY: Cloudflare Turnstile's secret key
  - RESEND_API_KEY: Resend's API key
  - CONTACT_TO: where messages go (her inbox)
  - CONTACT_FROM: the sender, e.g. "ML Productions website <website@her-domain>"

  While building locally (npm run dev) a missing setting is allowed: the
  message is printed in the terminal instead of emailed. On the live site a
  missing setting is an error, so nothing is silently lost.

  Resend is called with a plain fetch() to its API, so no extra package.
*/
import { SITE } from "@/content/site";

const DEV = process.env.NODE_ENV !== "production";
const LIMITS = { name: 100, email: 200, company: 120, message: 5000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Fields = { name: string; email: string; company: string; subject: string; message: string };

/** Turns anything into a trimmed string, at most `max` characters. */
function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function fail(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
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
  // The subject line is built from the visitor's name, so line breaks are removed.
  const subject = `[${tag}] New enquiry from ${f.name}`.replace(/[\r\n]+/g, " ");
  const text = [
    `Name: ${f.name}`,
    `Email: ${f.email}`,
    `Company: ${f.company || "(not given)"}`,
    `About: ${f.subject}`,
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

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], reply_to: f.email, subject, text }),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text()}`);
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

  // 1. Check the fields.
  const f: Fields = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    company: clean(body.company, LIMITS.company),
    subject: clean(body.subject, 100),
    message: clean(body.message, LIMITS.message),
  };
  const choice = SITE.form.subjects.find((s) => s.label === f.subject);
  if (!f.name) return fail(400, "Please add your name.");
  if (!EMAIL.test(f.email)) return fail(400, "Please check your email address.");
  if (!choice) return fail(400, "Please choose what it's about.");
  if (f.message.length < 2) return fail(400, "Please add a message.");

  try {
    // 3. Turnstile.
    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? null;
    if (!(await passedTurnstile(clean(body.token, 4096), ip))) {
      return fail(400, "The spam check didn't pass. Please try again.");
    }
    // 4. Send.
    await sendEmail(f, choice.tag);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[contact form]", err);
    return fail(500, "The message couldn't be sent.");
  }
}
