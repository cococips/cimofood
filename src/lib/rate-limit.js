import { NextResponse } from "next/server";

const buckets = new Map();
let lastSweepAt = 0;

function sweepExpired(now) {
  if (now - lastSweepAt < 60_000) return;
  lastSweepAt = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function getClientIp(request) {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip");
  if (netlifyIp) return netlifyIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}

/**
 * Checks and consumes one slot in an in-memory fixed-window rate limiter.
 */
export function checkRateLimit({
  namespace,
  identifier,
  limit,
  windowMs,
}) {
  const now = Date.now();
  sweepExpired(now);

  const key = `${namespace}:${identifier || "anon"}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    retryAfterSeconds: 0,
  };
}

export function enforceRateLimit(
  request,
  { namespace, limit, windowMs, suffix = "", message }
) {
  const ip = getClientIp(request);
  const identifier = suffix ? `${ip}:${suffix}` : ip;
  const result = checkRateLimit({ namespace, identifier, limit, windowMs });
  if (result.allowed) return null;

  return NextResponse.json(
    {
      error:
        message ||
        `Terlalu banyak percobaan. Coba lagi dalam ${result.retryAfterSeconds} detik.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
      },
    }
  );
}
