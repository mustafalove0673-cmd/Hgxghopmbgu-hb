import crypto from 'node:crypto';

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface StoredPasscodeHash {
  salt: string;
  hash: string;
  createdAt: string;
}

export interface AdminTokenPayload {
  sub: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

export function validatePasscodeStrength(raw: unknown): {
  valid: boolean;
  passcode: string;
  error?: string;
} {
  if (typeof raw !== 'string') {
    return { valid: false, passcode: '', error: 'Yönetici şifresi metin olmalıdır.' };
  }
  const trimmed = raw.trim();
  if (trimmed.length < 8) {
    return { valid: false, passcode: '', error: 'Yönetici şifresi en az 8 karakter olmalıdır.' };
  }
  if (trimmed.length > 128) {
    return { valid: false, passcode: '', error: 'Yönetici şifresi en fazla 128 karakter olabilir.' };
  }
  return { valid: true, passcode: trimmed };
}

export function hashPasscode(passcode: string, existingSalt?: string): StoredPasscodeHash {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return {
    salt,
    hash: derived,
    createdAt: new Date().toISOString(),
  };
}

export function verifyPasscodeHash(passcode: string, stored: StoredPasscodeHash): boolean {
  if (!passcode || !stored?.salt || !stored?.hash) return false;
  try {
    const derived = crypto.scryptSync(passcode, stored.salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
    const expected = Buffer.from(stored.hash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyConstantTimeSecret(candidate: string, expected: string): boolean {
  if (!candidate || !expected) return false;
  const candDigest = crypto.createHash('sha256').update(candidate).digest();
  const expDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(candDigest, expDigest);
}

export class AdminTokenService {
  private readonly secret: Buffer;
  private readonly revokedJtis = new Map<string, number>();

  constructor(secretSource?: string) {
    const raw = (secretSource ?? process.env.SESSION_SECRET ?? '').trim();
    this.secret =
      raw.length >= 16
        ? crypto.createHash('sha256').update(raw).digest()
        : crypto.randomBytes(32);
  }

  issue(nowMs = Date.now()): { token: string; expiresAt: string } {
    const payload: AdminTokenPayload = {
      sub: 'admin',
      jti: crypto.randomUUID(),
      iat: nowMs,
      exp: nowMs + TOKEN_TTL_MS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', this.secret).update(encoded).digest('base64url');
    return {
      token: `${encoded}.${sig}`,
      expiresAt: new Date(payload.exp).toISOString(),
    };
  }

  verify(token: string | undefined | null, nowMs = Date.now()): AdminTokenPayload | null {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [encoded, providedSig] = parts;
    if (!encoded || !providedSig) return null;

    const expectedSig = crypto.createHmac('sha256', this.secret).update(encoded).digest('base64url');
    const providedBuf = Buffer.from(providedSig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

    try {
      const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
      if (parsed.sub !== 'admin' || typeof parsed.jti !== 'string' || typeof parsed.exp !== 'number') {
        return null;
      }
      if (parsed.exp <= nowMs) return null;
      this.pruneRevoked(nowMs);
      if (this.revokedJtis.has(parsed.jti)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  revoke(token: string | undefined | null, nowMs = Date.now()): boolean {
    const verified = this.verify(token, nowMs);
    if (!verified) return false;
    this.revokedJtis.set(verified.jti, verified.exp);
    this.pruneRevoked(nowMs);
    return true;
  }

  private pruneRevoked(nowMs: number) {
    if (this.revokedJtis.size < 64) return;
    for (const [jti, exp] of this.revokedJtis.entries()) {
      if (exp <= nowMs) {
        this.revokedJtis.delete(jti);
      }
    }
  }
}

export function extractBearerToken(authorizationHeader: unknown): string | null {
  if (typeof authorizationHeader !== 'string') return null;
  const match = authorizationHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/);
  return match ? match[1] : null;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class SlidingWindowRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxBuckets: number;
  private readonly buckets = new Map<string, number[]>();

  constructor(options: { maxRequests: number; windowMs: number; maxBuckets?: number }) {
    this.maxRequests = Math.max(1, options.maxRequests);
    this.windowMs = Math.max(1000, options.windowMs);
    this.maxBuckets = options.maxBuckets ?? 2000;
  }

  check(key: string, nowMs = Date.now()): RateLimitResult {
    const safeKey = (key || 'unknown').slice(0, 120);
    const cutoff = nowMs - this.windowMs;
    const existing = this.buckets.get(safeKey) ?? [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      this.buckets.set(safeKey, recent);
      const oldest = recent[0] ?? nowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    recent.push(nowMs);
    this.buckets.set(safeKey, recent);

    if (this.buckets.size > this.maxBuckets) {
      this.prune(cutoff);
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSeconds: 0,
    };
  }

  private prune(cutoff: number) {
    for (const [bucketKey, timestamps] of this.buckets.entries()) {
      const recent = timestamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) {
        this.buckets.delete(bucketKey);
      } else {
        this.buckets.set(bucketKey, recent);
      }
    }
    while (this.buckets.size > this.maxBuckets) {
      const oldestKey = this.buckets.keys().next().value;
      if (!oldestKey) break;
      this.buckets.delete(oldestKey);
    }
  }
}

export function isValidWorkflowStatus(
  value: unknown
): value is 'received' | 'contacted' | 'completed' {
  return value === 'received' || value === 'contacted' || value === 'completed';
}
