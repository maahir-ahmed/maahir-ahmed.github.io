// GET /admin/export: a JSON copy of everything editable in /admin.
//
// The database only holds site content. The admin password hash and the
// session secret live in environment variables and sessions are signed
// cookies, so none of them can reach this file. The table list is still an
// explicit allowlist: a new model is left out until it is added here, and
// backup.test.mjs fails until every model in schema.prisma is either exported
// or listed in EXCLUDED_MODELS with a reason.
import { cookieName, verifyToken } from './auth.js'
import { CONTENT_TYPES } from './content-types.js'

export const BACKUP_FORMAT = 'maahirahmed.com-cms-backup'
export const BACKUP_VERSION = 1

// Prisma client names (camelCase), in a stable order
export const EXPORTED_MODELS = [...new Set([...CONTENT_TYPES.map((type) => type.model), 'setting'])]

// Models in schema.prisma deliberately left out, with why. Empty today.
export const EXCLUDED_MODELS = {}

const ORDER = { setting: [{ key: 'asc' }] }

// en-CA formats as YYYY-MM-DD. Node ships full ICU with its own time zone
// data, so this needs no tzdata package in the Alpine image.
const SYDNEY_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Australia/Sydney',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// The calendar date in Sydney, so a backup taken in the morning is not named
// after the previous (UTC) day
export function sydneyDate(date) {
  return SYDNEY_DAY.format(date)
}
const DEFAULT_ORDER = [{ position: 'asc' }, { id: 'asc' }]

// The value of one cookie from a raw Cookie header
export function cookieFrom(header, name) {
  for (const part of String(header ?? '').split(';')) {
    const at = part.indexOf('=')
    if (at === -1) continue
    if (part.slice(0, at).trim() !== name) continue
    const value = part.slice(at + 1).trim()
    try {
      return decodeURIComponent(value)
    } catch {
      return value
    }
  }
  return undefined
}

const json = (body, status, extra = {}) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      ...extra,
    },
  })

export async function readBackup(db, now = new Date()) {
  const rows = await Promise.all(
    EXPORTED_MODELS.map((model) => db[model].findMany({ orderBy: ORDER[model] ?? DEFAULT_ORDER })),
  )
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    tables: Object.fromEntries(EXPORTED_MODELS.map((model, i) => [model, rows[i]])),
  }
}

// `request` is a standard Request; `db` is the Prisma client (or a stand-in)
export async function backupResponse(request, db, now = new Date()) {
  if (!verifyToken(cookieFrom(request.headers.get('cookie'), cookieName), now.getTime())) {
    return json({ error: 'Sign in to /admin first.' }, 401)
  }

  let backup
  try {
    backup = await readBackup(db, now)
  } catch (error) {
    console.error('admin export failed', error)
    return json({ error: 'The database did not respond. Try again.' }, 503)
  }

  return json(backup, 200, {
    'Content-Disposition': `attachment; filename="cms-backup-${sydneyDate(now)}.json"`,
  })
}
