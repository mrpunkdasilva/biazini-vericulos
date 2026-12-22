interface AttemptBucket {
  count: number;
  resetAt: number;
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_ATTEMPTS = 5;
const LEAD_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const LEAD_MAX_SUBMISSIONS = 12;

const buckets = new Map<string, AttemptBucket>();

function checkBucketLimit(
  bucketKey: string,
  windowMs: number,
  maxAttempts: number,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const current = buckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    buckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  buckets.set(bucketKey, current);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkLoginRateLimit(key: string, now = Date.now()): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  return checkBucketLimit(`login:${key}`, LOGIN_WINDOW_MS, LOGIN_MAX_ATTEMPTS, now);
}

export function resetLoginRateLimit(key: string): void {
  buckets.delete(`login:${key}`);
}

export function checkLeadRateLimit(key: string, now = Date.now()): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  return checkBucketLimit(`lead:${key}`, LEAD_WINDOW_MS, LEAD_MAX_SUBMISSIONS, now);
}

export function resetLeadRateLimit(key: string): void {
  buckets.delete(`lead:${key}`);
}
