/**
 * In-memory fixed-window rate limiter.
 *
 * Suitable for a single Node instance / long-lived server. On serverless
 * (Vercel) each instance keeps its own counters, which still throttles
 * bursts per instance and is a meaningful improvement over no limiting.
 * For strict global limits later, swap the Map for Redis / Upstash.
 */

const buckets = new Map();
const MAX_BUCKETS = 5000;

function sweepExpired(now) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(key);
  }
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * @param {{ key: string, limit?: number, windowMs?: number }} options
 * @returns {{ ok: boolean, remaining: number, retryAfterSeconds: number, resetAt: number }}
 */
export function rateLimit({ key, limit = 5, windowMs = 15 * 60 * 1000 }) {
  const now = Date.now();
  sweepExpired(now);

  let bucket = buckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  return {
    ok: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    resetAt: bucket.resetAt,
  };
}

export function tooManyResponse(result) {
  return Response.json(
    {
      success: false,
      message: 'Too many attempts. Please wait a moment and try again.',
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfterSeconds),
      },
    }
  );
}
