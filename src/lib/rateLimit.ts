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

  If Upstash is slow (over 1.5 s), down, or not set up on the live site,
  a backup counter in the server's own memory takes over (underMemoryLimit).
  It's weaker: each running copy of the server keeps its own counts, and
  they're wiped when that copy stops. It never blocks on an error. While
  building locally with no settings, there's no limit at all.
  On Netlify, netlify.toml adds a third guard in front of all this.

  Settings (from her Upstash account, see .env.example):
  UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
*/

const LIMITS = [
  { name: "10m", seconds: 10 * 60, max: 3 },
  { name: "day", seconds: 24 * 60 * 60, max: 10 },
];

/** Backup counts, kept only in this server copy's memory. Never written anywhere. */
const memory = new Map<string, number[]>(); // visitor address -> times they sent (ms)

/** true = allowed to send. Used only when Upstash can't be reached. */
function underMemoryLimit(ip: string): boolean {
  const now = Date.now();
  // Keep the last day only, add this attempt first (like Upstash), and cap the list:
  // the biggest limit is 10, so 20 times is plenty even if someone keeps hammering.
  const times = [...(memory.get(ip) ?? []).filter((t) => t > now - 86_400_000), now].slice(-20);
  // shortcut: wipes every count when 1,000 visitors pile up (a big spread-out flood); fine for a backup.
  if (memory.size > 1000) memory.clear();
  memory.set(ip, times);
  return LIMITS.every((l) => times.filter((t) => t > now - l.seconds * 1000).length <= l.max);
}

/** The visitor's address, scrambled with a secret and today's date. */
async function scramble(ip: string, secret: string) {
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(`${secret}|${day}|${ip}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Buffer.from(hash).toString("hex").slice(0, 32);
}

/** true = allowed to send; false = over a limit. Falls back to memory on any problem. */
export async function underRateLimit(ip: string | null): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!ip) return true; // no address to count by: don't block
  if (!url || !token) return process.env.NODE_ENV !== "production" || underMemoryLimit(ip); // local building: no limit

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
    console.error("[contact form] rate limit check failed, using the memory backup:", err);
    return underMemoryLimit(ip);
  }
}
