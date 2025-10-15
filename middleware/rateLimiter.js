// In-memory rate limiter with two constraints per IP:
// 1) Max 5 requests per 2-minute window (any payload)
// 2) Max 5 requests with IDENTICAL payload per 2-minute window

const WINDOW_MS = 2 * 30 * 1000; // 1 minutes
const MAX_REQUESTS = 5;

// Structure:
// ipStore: Map<ip, { requests: Array<{ts:number}>, payloadCounts: Map<payloadKey, Array<{ts:number}>> }>
const ipStore = new Map();

function pruneOldEntries(storeEntry, now) {
  const threshold = now - WINDOW_MS;

  // Prune global requests
  if (storeEntry.requests && storeEntry.requests.length) {
    storeEntry.requests = storeEntry.requests.filter((r) => r.ts > threshold);
  }

  // Prune per-payload counts
  if (storeEntry.payloadCounts) {
    for (const [key, arr] of storeEntry.payloadCounts.entries()) {
      const pruned = arr.filter((r) => r.ts > threshold);
      if (pruned.length === 0) {
        storeEntry.payloadCounts.delete(key);
      } else {
        storeEntry.payloadCounts.set(key, pruned);
      }
    }
  }
}

function stableStringify(value) {
  // Deterministic stringify by sorting object keys recursively
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v)).join(',')}]`;
  const keys = Object.keys(value).sort();
  const entries = keys.map((k) => `"${k}":${stableStringify(value[k])}`);
  return `{${entries.join(',')}}`;
}

module.exports = function rateLimiter() {
  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';

    if (!ipStore.has(ip)) {
      ipStore.set(ip, { requests: [], payloadCounts: new Map() });
    }
    const entry = ipStore.get(ip);

    // Prune old entries first
    pruneOldEntries(entry, now);

    // Check global per-IP limit
    if (entry.requests.length >= MAX_REQUESTS) {
      return res.status(429).json({
        status: 'FAILED',
        message: `Rate limit exceeded: max ${MAX_REQUESTS} requests per ${WINDOW_MS / 30000} minutes`,
      });
    }

    // Compute payload key and check per-payload limit
    const payloadKey = stableStringify(req.body || {});
    const payloadArr = entry.payloadCounts.get(payloadKey) || [];
    if (payloadArr.length >= MAX_REQUESTS) {
      return res.status(429).json({
        status: 'FAILED',
        message: `Too many identical requests within ${WINDOW_MS / 30000} minutes`,
      });
    }

    // Record current request
    entry.requests.push({ ts: now });
    payloadArr.push({ ts: now });
    entry.payloadCounts.set(payloadKey, payloadArr);

    next();
  };
};


