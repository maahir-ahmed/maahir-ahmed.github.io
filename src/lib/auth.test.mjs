import assert from 'node:assert/strict'
import test from 'node:test'

process.env.SESSION_SECRET = 'x'.repeat(48)

const {
  clientKeyFrom,
  cookieOptions,
  createToken,
  sign,
  tokenBucket,
  hashPassword,
  recordFailure,
  throttle,
  verifyPassword,
  verifyToken,
} = await import('./auth.js')

test('password round-trips and rejects the wrong one', () => {
  const stored = hashPassword('correct horse battery staple')
  assert.equal(verifyPassword('correct horse battery staple', stored), true)
  assert.equal(verifyPassword('wrong', stored), false)
})

test('password verification rejects junk instead of throwing', () => {
  for (const junk of ['', 'nosalt', 'salt:notpaddedhex', 'a:b', undefined, null, 42]) {
    assert.equal(verifyPassword('x', junk), false)
  }
})

test('a salt is generated per hash', () => {
  assert.notEqual(hashPassword('same'), hashPassword('same'))
})

test('a valid token verifies', () => {
  assert.equal(verifyToken(createToken()), true)
})

test('a tampered payload is rejected', () => {
  const [payload, signature] = createToken().split('.')
  const forged = Buffer.from(JSON.stringify({ exp: Date.now() + 1e10 })).toString('base64url')
  assert.notEqual(forged, payload)
  assert.equal(verifyToken(`${forged}.${signature}`), false)
})

test('an expired token is rejected', () => {
  const token = createToken(Date.now() - 24 * 60 * 60 * 1000)
  assert.equal(verifyToken(token), false)
})

test('a signature from another purpose never verifies as an admin session', async () => {
  const { encodeProgress } = await import('./ctf.js')
  assert.equal(verifyToken(encodeProgress(['source'])), false)
})

test('malformed tokens are rejected instead of throwing', () => {
  for (const junk of ['', 'a', 'a.b', '.', undefined, null, 42, 'a.b.c']) {
    assert.equal(verifyToken(junk), false)
  }
})

test('throttle locks out after repeated failures and expires', () => {
  const key = 'test-key'
  assert.equal(throttle(key), true)
  for (let i = 0; i < 5; i += 1) recordFailure(key)
  assert.equal(throttle(key), false, 'should be locked out')
  assert.equal(throttle(key, Date.now() + 16 * 60 * 1000), true, 'lockout should expire')
})

test('partial failure counts expire with the window', () => {
  const now = Date.now()
  const key = 'partial-key'
  for (let i = 0; i < 4; i += 1) recordFailure(key, now)
  recordFailure(key, now + 16 * 60 * 1000) // a month of quiet, then one typo
  assert.equal(throttle(key, now + 16 * 60 * 1000), true, 'four stale failures + one fresh must not lock out')
})

test('spoofed keys cannot dodge the global cap', () => {
  const now = Date.now() + 60 * 60 * 1000 // clear of the other tests' windows
  for (let i = 0; i < 50; i += 1) recordFailure(`spoof-${i}`, now)
  assert.equal(throttle('spoof-new', now), false, 'fresh key must be refused once the global cap is hit')
  assert.equal(throttle('spoof-new', now + 16 * 60 * 1000), true, 'global cap should expire')
})

const headersOf = (map) => ({ get: (name) => map[name] ?? null })

test('client key trusts Cloudflare, then only the last forwarded hop', () => {
  assert.equal(clientKeyFrom(headersOf({ 'cf-connecting-ip': '1.1.1.1', 'x-forwarded-for': '9.9.9.9' })), '1.1.1.1')
  assert.equal(clientKeyFrom(headersOf({ 'x-forwarded-for': 'spoofed, 10.0.0.1, 172.16.0.2 ' })), '172.16.0.2')
  assert.equal(clientKeyFrom(headersOf({ 'x-forwarded-for': ' , ' })), 'unknown')
  assert.equal(clientKeyFrom(headersOf({})), 'unknown')
  assert.equal(clientKeyFrom(new Headers({ 'x-forwarded-for': 'a, b' })), 'b', 'works with real Headers')
})

test('token bucket allows a burst, then refills one token per interval', () => {
  const allow = tokenBucket({ burst: 3, refillMs: 1000 })
  const t = 1_000_000
  assert.deepEqual([1, 2, 3, 4].map(() => allow('k', t)), [true, true, true, false])
  assert.equal(allow('k', t + 999), false, 'no token before a full interval')
  assert.equal(allow('k', t + 1000), true)
  assert.equal(allow('k', t + 1000), false)
  assert.equal(allow('other', t), true, 'keys are independent')
})

test('token bucket keeps part-earned time instead of discarding it', () => {
  const allow = tokenBucket({ burst: 3, refillMs: 1000 })
  const t = 5_000_000
  for (let i = 0; i < 3; i += 1) allow('k', t)
  assert.equal(allow('k', t + 1500), true, 'one token earned at +1000')
  // The 500 ms left over counts toward the next token, due at +2000
  assert.equal(allow('k', t + 2000), true)
  assert.equal(allow('k', t + 2000), false)
})

test('a full bucket does not bank extra time', () => {
  const allow = tokenBucket({ burst: 1, refillMs: 1000 })
  const t = 6_000_000
  assert.equal(allow('k', t), true)
  assert.equal(allow('k', t + 1500), true)
  assert.equal(allow('k', t + 2000), false, 'the bucket was full from +1000 to +1500')
  assert.equal(allow('k', t + 2500), true)
})

test('token bucket memory stays bounded under many spoofed keys', () => {
  const allow = tokenBucket({ burst: 2, refillMs: 1000, maxKeys: 100 })
  const t = 9_000_000
  allow('victim', t)
  allow('victim', t)
  for (let i = 0; i < 5000; i += 1) allow(`spoof-${i}`, t)
  // A pruned key starts with a full bucket again, which is the worst a flood
  // can do: it can never grow the map past maxKeys.
  assert.ok(allow.size() <= 100, `map grew to ${allow.size()}`)
  assert.equal(allow('fresh', t), true)
})

test('signatures depend on the purpose and the payload', () => {
  assert.notEqual(sign('admin', 'p'), sign('ctf', 'p'))
  assert.notEqual(sign('admin', 'p'), sign('admin', 'q'))
  assert.equal(sign('admin', 'p'), sign('admin', 'p'))
})

test('a token signed by another secret never verifies', async () => {
  const token = createToken()
  process.env.SESSION_SECRET = 'z'.repeat(48)
  try {
    assert.equal(verifyToken(token), false)
  } finally {
    process.env.SESSION_SECRET = 'x'.repeat(48)
  }
  assert.equal(verifyToken(token), true)
})

test('a short or missing session secret fails loudly instead of signing weakly', () => {
  const saved = process.env.SESSION_SECRET
  try {
    process.env.SESSION_SECRET = 'short'
    assert.throws(() => createToken(), /at least 32/)
    delete process.env.SESSION_SECRET
    assert.throws(() => createToken(), /must be set/)
  } finally {
    process.env.SESSION_SECRET = saved
  }
})

test('a token exactly at its expiry is rejected', () => {
  const now = 1_700_000_000_000
  const token = createToken(now)
  assert.equal(verifyToken(token, now + 12 * 60 * 60 * 1000 - 1), true)
  assert.equal(verifyToken(token, now + 12 * 60 * 60 * 1000), false)
})

test('the admin cookie is httpOnly, lax and site-wide', () => {
  assert.equal(cookieOptions.httpOnly, true)
  assert.equal(cookieOptions.sameSite, 'lax')
  assert.equal(cookieOptions.path, '/')
  assert.equal(cookieOptions.maxAge, 12 * 60 * 60)
})

test('a successful login clears that key, not the others', async () => {
  const { clearFailures } = await import('./auth.js')
  const now = Date.now() + 3 * 60 * 60 * 1000 // clear of the other tests' windows
  for (let i = 0; i < 5; i += 1) { recordFailure('clear-a', now); recordFailure('clear-b', now) }
  clearFailures('clear-a')
  assert.equal(throttle('clear-a', now), true)
  assert.equal(throttle('clear-b', now), false)
})
