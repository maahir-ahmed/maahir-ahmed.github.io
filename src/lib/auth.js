import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const COOKIE = 'admin_session'
const MAX_AGE_SECONDS = 60 * 60 * 12
const KEY_LENGTH = 64

// These run in the Node runtime only (server components / server actions),
// never in middleware, which has no node:crypto.
function secret() {
  const value = process.env.SESSION_SECRET
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be set and at least 32 characters')
  }
  return value
}

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(password, salt, KEY_LENGTH).toString('hex')}`
}

export function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false
  const [salt, expected] = stored.split(':')
  if (!salt || !expected) return false
  let expectedBuf
  try {
    expectedBuf = Buffer.from(expected, 'hex')
  } catch {
    return false
  }
  if (expectedBuf.length !== KEY_LENGTH) return false
  return timingSafeEqual(scryptSync(password, salt, KEY_LENGTH), expectedBuf)
}

// The purpose is signed along with the payload, so a value signed for one
// cookie (the CTF progress) can never verify as another (the admin session).
export function sign(purpose, payload) {
  return createHmac('sha256', secret()).update(`${purpose}:${payload}`).digest('base64url')
}

export function createToken(now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ exp: now + MAX_AGE_SECONDS * 1000 }),
  ).toString('base64url')
  return `${payload}.${sign('admin', payload)}`
}

export function verifyToken(token, now = Date.now()) {
  if (typeof token !== 'string') return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false

  const expected = Buffer.from(sign('admin', payload))
  const given = Buffer.from(signature)
  if (expected.length !== given.length) return false
  if (!timingSafeEqual(expected, given)) return false

  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return typeof exp === 'number' && exp > now
  } catch {
    return false
  }
}

// Single-process throttle. The app runs as one container; if it is ever scaled
// out this needs to move to the database.
//
// The global cap exists because the per-key limit alone is spoofable: whoever
// controls their forwarded header controls their key. It also bounds the map,
// since a refused attempt never records a failure. Every scrypt call runs on
// the one main thread, so capping failures also caps that work.
const attempts = new Map()
let globalRecord = { count: 0, first: 0 }
const MAX_ATTEMPTS = 5
const GLOBAL_MAX_ATTEMPTS = 50
const WINDOW_MS = 15 * 60 * 1000

const fresh = (record, now) => Boolean(record) && now - record.first < WINDOW_MS

export function throttle(key, now = Date.now()) {
  if (fresh(globalRecord, now) && globalRecord.count >= GLOBAL_MAX_ATTEMPTS) return false
  const record = attempts.get(key)
  if (!fresh(record, now)) {
    attempts.delete(key)
    return true
  }
  return record.count < MAX_ATTEMPTS
}

export function recordFailure(key, now = Date.now()) {
  if (!fresh(globalRecord, now)) globalRecord = { count: 0, first: now }
  globalRecord.count += 1
  for (const [k, record] of attempts) if (!fresh(record, now)) attempts.delete(k)
  const record = attempts.get(key)
  if (fresh(record, now)) record.count += 1
  else attempts.set(key, { count: 1, first: now })
}

export function clearFailures(key) {
  attempts.delete(key)
}

export const cookieName = COOKIE

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: MAX_AGE_SECONDS,
}

// Who is asking, for rate limiting. Cloudflare sets cf-connecting-ip itself.
// The FIRST x-forwarded-for value is whatever the client sent (proxies
// append), so only the last hop is trusted. `headers` is anything with get().
export function clientKeyFrom(headers) {
  const hops = (headers?.get('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return headers?.get('cf-connecting-ip') ?? hops.at(-1) ?? 'unknown'
}

// A token bucket per key: `burst` requests at once, refilling one per
// `refillMs`. Memory is bounded: past `maxKeys`, buckets that have refilled
// completely are forgotten (they behave exactly like a new key), then the
// oldest go.
export function tokenBucket({ burst, refillMs, maxKeys = 10_000 }) {
  const buckets = new Map()

  function prune(now) {
    for (const [key, bucket] of buckets) {
      if (buckets.size <= maxKeys) return
      if (bucket.tokens + (now - bucket.at) / refillMs >= burst) buckets.delete(key)
    }
    for (const key of buckets.keys()) {
      if (buckets.size <= maxKeys) return
      buckets.delete(key)
    }
  }

  function allow(key, now = Date.now()) {
    const bucket = buckets.get(key) ?? { tokens: burst, at: now }
    const gained = Math.floor((now - bucket.at) / refillMs)
    if (gained > 0) {
      bucket.tokens = Math.min(burst, bucket.tokens + gained)
      // Keep the part-earned token rather than discarding it
      bucket.at = bucket.tokens === burst ? now : bucket.at + gained * refillMs
    }
    buckets.delete(key) // re-insert so iteration order is least recently used first
    buckets.set(key, bucket)
    if (buckets.size > maxKeys) prune(now)
    if (bucket.tokens <= 0) return false
    bucket.tokens -= 1
    return true
  }
  allow.size = () => buckets.size
  return allow
}
