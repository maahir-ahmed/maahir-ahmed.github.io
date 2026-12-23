import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

process.env.SESSION_SECRET = 's'.repeat(48)
// Stand-ins, so the tests can prove neither ever reaches the export
process.env.ADMIN_PASSWORD_HASH = 'feedfacecafebeef:' + 'ab'.repeat(64)

const { cookieName, createToken, sign } = await import('./auth.js')
const { BACKUP_FORMAT, EXCLUDED_MODELS, EXPORTED_MODELS, backupResponse, cookieFrom, sydneyDate } = await import('./backup.js')

const NOW = new Date('2026-12-23T01:02:03.000Z')

// A Prisma stand-in that records which models were read and refuses any
// model outside the allowlist
function fakeDb({ fail = false } = {}) {
  const read = []
  const rows = {
    production: [{ id: 'p1', slug: 'demo-event', event: 'Demo Event', date: '1 Jan 2026', year: 2026, role: 'Director', description: 'A show', tech: ['vMix'], photos: [], logo: null, logoDark: null, position: 0 }],
    project: [{ id: 'pr1', title: 'Site', description: 'This site', tech: ['Next.js'], github: 'https://github.com/example/site', demo: null, position: 0 }],
    setting: [{ key: 'hero.name', value: 'Maahir Ahmed' }],
  }
  const db = new Proxy({}, {
    get(_target, model) {
      if (!EXPORTED_MODELS.includes(model)) throw new Error(`unexpected model ${String(model)}`)
      return {
        findMany: async (args) => {
          read.push({ model, args })
          if (fail) throw new Error('connection refused')
          return rows[model] ?? []
        },
      }
    },
  })
  return { db, read }
}

const request = (cookie) => new Request('http://localhost/admin/export', { headers: cookie ? { cookie } : {} })

test('cookieFrom finds one cookie among several, and nothing when it is absent', () => {
  assert.equal(cookieFrom('a=1; admin_session=tok.sig; b=2', 'admin_session'), 'tok.sig')
  assert.equal(cookieFrom('xadmin_session=nope; admin_session=yes', 'admin_session'), 'yes')
  assert.equal(cookieFrom('admin_session=%E0%A4', 'admin_session'), '%E0%A4')
  assert.equal(cookieFrom('a=1', 'admin_session'), undefined)
  assert.equal(cookieFrom(null, 'admin_session'), undefined)
})

test('without a valid session the export is 401 and the database is never read', async () => {
  const [payload] = createToken(NOW.getTime()).split('.')
  const cookies = [
    undefined,
    `${cookieName}=`,
    `${cookieName}=junk`,
    `${cookieName}=${createToken(NOW.getTime() - 13 * 60 * 60 * 1000)}`, // expired
    `${cookieName}=${payload}.${sign('ctf', payload)}`, // signed for another purpose
    `other=${createToken(NOW.getTime())}`, // right value, wrong cookie
  ]
  for (const cookie of cookies) {
    const { db, read } = fakeDb()
    const response = await backupResponse(request(cookie), db, NOW)
    assert.equal(response.status, 401, String(cookie))
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('content-disposition'), null)
    assert.deepEqual(Object.keys(await response.json()), ['error'])
    assert.equal(read.length, 0, String(cookie))
  }
})

test('with a session it downloads every content table as JSON, uncached', async () => {
  const { db, read } = fakeDb()
  const response = await backupResponse(request(`theme=dark; ${cookieName}=${createToken(NOW.getTime())}`), db, NOW)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'application/json; charset=utf-8')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="cms-backup-2026-12-23.json"')

  const body = await response.json()
  assert.equal(body.format, BACKUP_FORMAT)
  assert.equal(body.version, 1)
  assert.equal(body.exportedAt, NOW.toISOString())
  assert.deepEqual(Object.keys(body.tables), EXPORTED_MODELS)
  assert.deepEqual(read.map((r) => r.model), EXPORTED_MODELS)
  assert.equal(body.tables.production[0].slug, 'demo-event')
  // A backup keeps admin-only fields that the public pages omit
  assert.equal(body.tables.project[0].github, 'https://github.com/example/site')
  assert.deepEqual(body.tables.setting, [{ key: 'hero.name', value: 'Maahir Ahmed' }])
})

test('the filename uses the Sydney date, which runs ahead of UTC around midnight', async () => {
  const cases = [
    // AEDT (UTC+11): Sydney midnight is 13:00 UTC the day before
    ['2026-12-23T12:59:59.000Z', '2026-12-23'],
    ['2026-12-23T13:00:00.000Z', '2026-12-24'],
    ['2026-12-23T23:59:59.000Z', '2026-12-24'],
    ['2026-12-24T00:00:00.000Z', '2026-12-24'],
    // AEST (UTC+10) in winter
    ['2026-07-01T13:59:59.000Z', '2026-07-01'],
    ['2026-07-01T14:00:00.000Z', '2026-07-02'],
    // New Year in Sydney while UTC is still in the old year
    ['2026-12-31T13:30:00.000Z', '2027-01-01'],
  ]
  for (const [iso, day] of cases) {
    const now = new Date(iso)
    assert.equal(sydneyDate(now), day, iso)
    const { db } = fakeDb()
    const response = await backupResponse(request(`${cookieName}=${createToken(now.getTime())}`), db, now)
    assert.equal(response.headers.get('content-disposition'), `attachment; filename="cms-backup-${day}.json"`, iso)
    // exportedAt stays an exact UTC instant
    assert.equal((await response.json()).exportedAt, iso)
  }
})

test('the export never contains the password hash, the session secret or the session token', async () => {
  const token = createToken(NOW.getTime())
  const { db } = fakeDb()
  const text = await (await backupResponse(request(`${cookieName}=${token}`), db, NOW)).text()
  for (const secret of [process.env.SESSION_SECRET, process.env.ADMIN_PASSWORD_HASH, process.env.ADMIN_PASSWORD_HASH.split(':')[1], token, token.split('.')[1]]) {
    assert.equal(text.includes(secret), false)
  }
  const keys = []
  JSON.parse(text, (key, value) => { keys.push(key); return value })
  assert.deepEqual(keys.filter((key) => /password|hash|secret|token|session|cookie/i.test(key)), [])
  assert.equal(EXPORTED_MODELS.some((model) => /session|user|account|token|secret/i.test(model)), false)
})

test('a database failure is a 503 with no partial data', async () => {
  const { db } = fakeDb({ fail: true })
  const original = console.error
  console.error = () => {}
  try {
    const response = await backupResponse(request(`${cookieName}=${createToken(NOW.getTime())}`), db, NOW)
    assert.equal(response.status, 503)
    assert.equal(response.headers.get('content-disposition'), null)
    assert.deepEqual(Object.keys(await response.json()), ['error'])
  } finally {
    console.error = original
  }
})

test('every model in schema.prisma is exported or deliberately excluded', () => {
  const schema = readFileSync(new URL('../../prisma/schema.prisma', import.meta.url), 'utf8')
  const models = [...schema.matchAll(/^model\s+(\w+)\s*\{/gm)].map(([, name]) => name[0].toLowerCase() + name.slice(1))
  assert.ok(models.length >= 12)
  for (const model of models) {
    assert.ok(EXPORTED_MODELS.includes(model) || model in EXCLUDED_MODELS, `${model} is neither exported nor excluded`)
  }
  for (const model of EXPORTED_MODELS) assert.ok(models.includes(model), `${model} is not in schema.prisma`)
})
