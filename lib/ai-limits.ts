import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/data/db";
import type { getUserKeys } from "@/lib/user-keys";

interface UsageDocument {
  _id: string;
  count: number;
  /** Removed by a TTL index once the day is over. */
  expiresAt: Date;
}

const DAY = 24 * 60 * 60 * 1000;

function dailyLimit(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return process.env[name]?.trim() && Number.isInteger(value) && value >= 0 ? value : fallback;
}

/** The hosting platform sets these headers, so visitors cannot choose their own address there. */
export function clientAddress(headers: Headers): string {
  const address = (headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim().toLowerCase();
  if (!address.includes(":") || address.includes(".")) return address.replace(/^::ffff:/, "");
  // One IPv6 connection usually owns a whole /64, so count that rather than each address in it.
  const [head, tail] = address.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":");
}

/**
 * Count one AI request made with the site's own key. Returns a 429 response when the
 * caller is out of requests for the day (UTC), or null when the request may go ahead.
 * Users with a key of their own pay for their requests, so they are not limited.
 */
export async function limitAIUse(
  request: Request,
  userId?: string,
  keys?: Awaited<ReturnType<typeof getUserKeys>>,
): Promise<NextResponse | null> {
  if (keys?.geminiKey || keys?.openaiKey || keys?.anthropicKey) return null;

  const limit = userId ? dailyLimit("AI_USER_DAILY_LIMIT", 100) : dailyLimit("AI_GUEST_DAILY_LIMIT", 10);
  const now = Date.now();
  const today = Math.floor(now / DAY);
  // Keyed hash: network addresses are never stored.
  const caller = createHmac("sha256", process.env.BETTER_AUTH_SECRET || "")
    .update(userId ? `user:${userId}` : `guest:${clientAddress(request.headers)}`)
    .digest("hex");

  const usage = await db.collection<UsageDocument>("ai_usage").findOneAndUpdate(
    { _id: `${today}:${caller}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((today + 2) * DAY) } },
    { upsert: true, returnDocument: "after" },
  );
  if (usage && usage.count <= limit) return null;

  const error = userId
    ? `You've used all ${limit} AI requests for today. Add your own API key in Settings to keep going, or come back tomorrow.`
    : `You've used all ${limit} free AI requests for today. Sign in to get more.`;
  return NextResponse.json({ error }, { status: 429, headers: { "Retry-After": String(Math.ceil(((today + 1) * DAY - now) / 1000)) } });
}
