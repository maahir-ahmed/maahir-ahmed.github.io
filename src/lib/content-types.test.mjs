import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONTENT_TYPES, coerce, fieldError, fieldErrors, getContentType, present, validate } from './content-types.js'
import { PAGES, adminPathOf } from './pages.js'

const roleField = (typeKey, name) => getContentType(typeKey).fields.find((f) => f.name === name)

test('production roles round-trip through ticked boxes and "Other roles"', () => {
  const field = roleField('productions', 'role')
  // ticked boxes first, then the free-text lines (with a duplicate and blank line)
  const stored = coerce(field, ['Producer', 'Director', 'Observer\n\nProducer '])
  assert.equal(stored, 'Producer / Director / Observer')
  assert.deepEqual(present(field, stored), ['Producer', 'Director', 'Observer'])
})

test('a blank or junk number field fails validation instead of storing 0', () => {
  const year = getContentType('productions').fields.find((f) => f.name === 'year')
  assert.equal(coerce(year, ''), null)
  assert.equal(coerce(year, 'abc'), null)
  assert.equal(coerce(year, null), null)
  assert.equal(coerce(year, '2026'), 2026)
  const type = getContentType('courses')
  const data = { code: 'COMP1511', name: 'Programming Fundamentals', grade: coerce(roleField('courses', 'grade'), '') }
  assert.deepEqual(validate(type, data), ['Grade is required'])
})

test('organisation roles stay a list, and an empty roles field fails validation', () => {
  const field = roleField('production-orgs', 'roles')
  assert.deepEqual(coerce(field, ['Main Observer', 'GFX Operator']), ['Main Observer', 'GFX Operator'])
  assert.deepEqual(present(field, ['Producer']), ['Producer'])
  const errors = validate(getContentType('production-orgs'), { org: 'X', period: 'Y', roles: coerce(field, ['']) })
  assert.deepEqual(errors, ['Roles is required'])
})

const fieldOf = (typeKey, name) => getContentType(typeKey).fields.find((f) => f.name === name)

test('every content type has a unique key, a model and unique field names', () => {
  const keys = CONTENT_TYPES.map((t) => t.key)
  assert.equal(new Set(keys).size, keys.length)
  for (const type of CONTENT_TYPES) {
    assert.equal(typeof type.model, 'string', `${type.key} has no model`)
    assert.equal(typeof type.title, 'function', `${type.key} has no title`)
    const names = type.fields.map((f) => f.name)
    assert.equal(new Set(names).size, names.length, `${type.key} repeats a field`)
    assert.equal(names.includes('position'), false, `${type.key}: position is set by dragging, never a field`)
  }
})

test('every list a page uses is a registered content type with an /admin home', () => {
  for (const page of PAGES) {
    for (const section of page.sections) {
      for (const list of section.lists ?? []) {
        assert.ok(getContentType(list), `${page.key}.${section.key} uses unknown list ${list}`)
        assert.notEqual(adminPathOf(list), '/admin', `${list} has nowhere to be edited`)
      }
    }
  }
  assert.equal(getContentType('nope'), null)
})

test('field definitions survive the trip to the client editor as plain data', () => {
  for (const type of CONTENT_TYPES) {
    assert.deepEqual(JSON.parse(JSON.stringify(type.fields)), type.fields, `${type.key} fields are not plain`)
  }
})

test('coerce trims text, nulls empty URLs, and reads checkboxes', () => {
  assert.equal(coerce(fieldOf('projects', 'title'), '  Site  '), 'Site')
  assert.equal(coerce(fieldOf('projects', 'demo'), '   '), null)
  assert.equal(coerce(fieldOf('projects', 'demo'), ' https://a.b '), 'https://a.b')
  assert.equal(coerce(fieldOf('logos', 'invert'), 'on'), true)
  assert.equal(coerce(fieldOf('logos', 'invert'), null), false)
  assert.deepEqual(coerce(fieldOf('projects', 'tech'), ' React \r\n\n Node '), ['React', 'Node'])
  assert.equal(coerce(fieldOf('courses', 'grade'), ' 87.9 '), 87)
  assert.equal(coerce(fieldOf('courses', 'grade'), 'Infinity'), null)
})

test('present turns stored values back into form values', () => {
  assert.equal(present(fieldOf('projects', 'tech'), ['A', 'B']), 'A\nB')
  assert.equal(present(fieldOf('projects', 'tech'), null), '')
  assert.equal(present(fieldOf('projects', 'demo'), null), '')
  assert.equal(present(fieldOf('logos', 'invert'), null), false)
  assert.deepEqual(present(fieldOf('productions', 'role'), null), [])
  assert.deepEqual(present(fieldOf('production-orgs', 'roles'), undefined), [])
})

test('a typed role containing the " / " separator becomes separate roles', () => {
  const field = fieldOf('productions', 'role')
  assert.equal(coerce(field, ['Producer', 'Observer / Replay']), 'Producer / Observer / Replay')
  assert.equal(coerce(field, ['Producer', 'Producer/Director']), 'Producer / Director')
  // Organisation roles have no separator, so a slash is just part of the name
  assert.deepEqual(coerce(fieldOf('production-orgs', 'roles'), ['Audio / Video']), ['Audio / Video'])
})

test('fieldErrors names each failing field with a readable message', () => {
  const type = getContentType('productions')
  const errors = fieldErrors(type, {
    slug: 'Bad Slug', event: 'E', date: 'D', year: 1999, role: 'Producer',
    description: 'x', tech: [], photos: [], logo: 'logos/x.webp', logoDark: null,
  })
  assert.deepEqual(Object.keys(errors).sort(), ['logo', 'slug', 'year'])
  assert.match(errors.slug, /^Slug: /)
  assert.match(errors.year, /at least 2000/)
  assert.match(errors.logo, /must start with \//)
})

test('slugs: lowercase words joined by single hyphens', () => {
  const slug = fieldOf('productions', 'slug')
  for (const good of ['road-2-opens-4', 'scones', 'a1']) assert.equal(fieldError(slug, good), null, good)
  for (const bad of ['Road', 'a--b', '-a', 'a-', 'a b', 'a/b', 'é']) assert.notEqual(fieldError(slug, bad), null, bad)
})

test('URL fields take a site path or an http(s) link', () => {
  const logo = fieldOf('productions', 'logo')
  for (const good of ['/productions/logos/a.webp', 'https://x.y/z.png', 'http://x.y']) assert.equal(fieldError(logo, good), null)
  for (const bad of ['logos/a.webp', 'javascript:alert(1)', '/a b.png', 'https://']) assert.notEqual(fieldError(logo, bad), null, bad)
  assert.equal(fieldError(logo, null), null, 'optional URL may be empty')
})

test('number ranges are enforced, and only where defined', () => {
  const grade = fieldOf('courses', 'grade')
  assert.equal(fieldError(grade, 0), null)
  assert.equal(fieldError(grade, 100), null)
  assert.match(fieldError(grade, 101), /at most 100/)
  assert.match(fieldError(grade, -1), /at least 0/)
})

test('an unchanged legacy value is not blocked by a newer format rule', () => {
  const type = getContentType('productions')
  const stored = { slug: 'Legacy_Slug', event: 'E', date: 'D', year: 2024, role: 'Producer', description: 'x', tech: [], photos: [], logo: 'old/path.png', logoDark: null }
  assert.deepEqual(fieldErrors(type, { ...stored }, stored), {}, 'editing other fields must still save')
  assert.deepEqual(Object.keys(fieldErrors(type, { ...stored, slug: 'Other_Slug' }, stored)), ['slug'])
  assert.deepEqual(Object.keys(fieldErrors(type, { ...stored, event: '' }, stored)), ['event'], 'required always applies')
  assert.deepEqual(Object.keys(fieldErrors(type, { ...stored })), ['slug', 'logo'], 'creating checks everything')
})

test('the seeded production slugs and image paths all pass validation', async () => {
  const { readFileSync } = await import('node:fs')
  const seed = readFileSync(new URL('../../prisma/seed.mjs', import.meta.url), 'utf8')
  const slugs = [...seed.matchAll(/slug: '([^']+)'/g)].map((m) => m[1])
  assert.ok(slugs.length > 10)
  for (const slug of slugs) assert.equal(fieldError(fieldOf('productions', 'slug'), slug), null, slug)
  const imgs = [...seed.matchAll(/img: '([^']+)'/g)].map((m) => m[1])
  for (const img of imgs) assert.equal(fieldError(fieldOf('logos', 'img'), img), null, img)
  const darks = [...seed.matchAll(/imgDark: '([^']+)'/g)].map((m) => m[1])
  for (const img of darks) assert.equal(fieldError(fieldOf('logos', 'imgDark'), img), null, img)
})

test('admin-only lists never decide whether a public section shows', () => {
  const adminOnly = CONTENT_TYPES.filter((type) => type.adminOnly).map((type) => type.key)
  assert.deepEqual(adminOnly, ['production-roles'])
  for (const page of PAGES) {
    for (const section of page.sections) {
      const rule = section.hideWhenEmpty
      const watched = rule === true ? section.lists ?? [] : Array.isArray(rule) ? rule : []
      for (const key of adminOnly) assert.equal(watched.includes(key), false, `${page.key}.${section.key} watches ${key}`)
    }
  }
})
