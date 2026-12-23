// Static guards for /admin authorisation. The (dash) layout's check is
// skipped on client navigation (Next renders only the changed segments), and
// server actions and route handlers are endpoints of their own, so each one
// has to check the session itself.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const admin = join(root, 'src/app/admin')

function filesNamed(dir, name) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name === name)
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name))
}

// The body of the default export, up to its first return
function defaultExportBody(source) {
  const at = source.search(/export default (async )?function/)
  assert.notEqual(at, -1, 'no default export function')
  return source.slice(at, source.indexOf('return', at))
}

test('every /admin dashboard page checks the session before doing anything', () => {
  const pages = filesNamed(join(admin, '(dash)'), 'page.jsx')
  assert.ok(pages.length >= 4)
  for (const file of pages) {
    const body = defaultExportBody(readFileSync(file, 'utf8'))
    assert.match(body, /^export default async function \w+\([^)]*\) \{\n\s+await requireAdmin\(\)\n/, relative(root, file))
  }
})

test('every server action except login and logout starts with requireAdmin()', () => {
  const source = readFileSync(join(admin, 'actions.js'), 'utf8')
  const actions = [...source.matchAll(/^export async function (\w+)\([^)]*\) \{\n(.*)$/gm)]
  assert.ok(actions.length >= 6)
  for (const [, name, firstLine] of actions) {
    if (name === 'login' || name === 'logout') continue
    assert.equal(firstLine.trim(), 'await requireAdmin()', name)
  }
})

test('every /admin route handler checks the session', () => {
  const routes = filesNamed(admin, 'route.js')
  assert.ok(routes.length >= 1)
  for (const file of routes) {
    // backupResponse verifies the cookie itself (see backup.test.mjs)
    assert.match(readFileSync(file, 'utf8'), /backupResponse\(request,|await requireAdmin\(\)|await isAuthenticated\(\)/, relative(root, file))
  }
})
