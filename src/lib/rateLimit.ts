/*
  rateLimit.ts: stops one visitor sending the contact form over and over
  (leftovers B5). Server-only: used by app/api/contact/route.ts.

  The limits, per visitor (per internet address):
  - 3 messages in 10 minutes
  - 10 messages in a day
  Real people never get near them; a flood can't use up Resend's free
  daily allowance (about 100 emails) and block real enquiries.

  Where the counts live: Upstash, a small online counter, reached with
  plain web requests (no extra package), like Resend. Each count expires
  on its own after 10 minutes or a day.

  Privacy: visitors' addresses are never stored. Each one is scrambled
  (a SHA-256 hash, mixed with a secret and today's date), so the stored
  key can't be turned back into the address or linked across days.

  Never blocks real enquiries by accident: if Upstash is slow (over 1.5 s),
  down, or not set up, the message is allowed through ("fail open"). With
  the settings missing (local building) it's simply skipped.

  Settings (from her Upstash account, see .env.example):
  UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
*/

const LIMITS = [
  { name: "10m", seconds: 10 * 60, max: 3 },
  { name: "day", seconds: 24 * 60 * 60, max: 10 },
];

/** The visitor's address, scrambled with a secret and today's date. */
async function scramble(ip: string, secret: string) {
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(`${secret}|${day}|${ip}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Buffer.from(hash).toString("hex").slice(0, 32);
}

/** true = allowed to send; false = over a limit. Fails open on any problem. */
export async function underRateLimit(ip: string | null): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !ip) return true; // not set up (or no address): don't block

  try {
    const id = await scramble(ip, token);
    // One round trip: add 1 to each count, and start each count's timer if it's new.
    const commands = LIMITS.flatMap((l) => [
      ["INCR", `contact:${id}:${l.name}`],
      ["EXPIRE", `contact:${id}:${l.name}`, l.seconds, "NX"],
    ]);
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error(`Upstash answered ${res.status}`);
    const out = (await res.json()) as { result?: number; error?: string }[];
    // Results come in pairs (count, timer); the counts are at 0, 2, 4…
    return LIMITS.every((l, i) => {
      const count = out[i * 2]?.result;
      return typeof count !== "number" || count <= l.max;
    });
  } catch (err) {
    console.error("[contact form] rate limit check failed, allowing the message:", err);
    return true; // fail open: never lose a real enquiry because the counter is down
  }
}
