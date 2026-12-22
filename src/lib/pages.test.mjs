import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PAGES, getPage, getSection, orderKey, sectionOrder, settingKey, visibleOrder } from './pages.js'
import { sectionHref, sortLinks } from './nav.js'

test('page and section keys are unique, and every page pins exactly its hero', () => {
  assert.equal(new Set(PAGES.map((p) => p.key)).size, PAGES.length)
  for (const page of PAGES) {
    const keys = page.sections.map((s) => s.key)
    assert.equal(new Set(keys).size, keys.length, `${page.key} repeats a section`)
    assert.deepEqual(page.sections.filter((s) => s.pinned).map((s) => s.key), ['hero'], page.key)
  }
})

test('no two fields share a setting key, except the deliberately shared contact', () => {
  const owners = new Map()
  for (const page of PAGES) {
    for (const section of page.sections) {
      for (const field of section.fields) {
        const key = settingKey(page, section, field)
        const owner = owners.get(key)
        if (owner) assert.ok(section.shared && owner.shared, `${key} is claimed twice`)
        owners.set(key, section)
      }
    }
  }
})

test('the hideWhenEmpty lists of a section are lists it actually has', () => {
  for (const page of PAGES) {
    for (const section of page.sections) {
      if (!Array.isArray(section.hideWhenEmpty)) continue
      for (const list of section.hideWhenEmpty) assert.ok(section.lists.includes(list), `${page.key}.${section.key}: ${list}`)
    }
  }
})

test('sectionOrder keeps a saved order, drops stale keys and appends new sections', () => {
  const page = getPage('home')
  const all = sectionOrder(page)
  assert.deepEqual(all, ['about', 'projects', 'skills', 'experience', 'contact'])
  assert.deepEqual(sectionOrder(page, 'contact,gone,hero,about,contact'), ['contact', 'about', 'projects', 'skills', 'experience'])
  assert.deepEqual(sectionOrder(page, ''), all)
  assert.equal(orderKey(page), 'home.order')
})

test('lookups of unknown pages and sections return null instead of throwing', () => {
  assert.equal(getPage('nope'), null)
  assert.equal(getSection(null, 'hero'), null)
  assert.equal(getSection(getPage('home'), 'nope'), null)
})

test('an empty list hides its section; text sections always show', () => {
  const page = getPage('home')
  const order = sectionOrder(page)
  const full = { projects: [{}], skills: [{}], experience: [{}], 'about-facts': [] }
  assert.deepEqual(visibleOrder(page, order, full), order, 'about shows without facts: it has its own text')
  assert.deepEqual(visibleOrder(page, order, { ...full, projects: [] }), ['about', 'skills', 'experience', 'contact'])
  assert.deepEqual(visibleOrder(page, order, {}), ['about', 'contact'])
})

test('production credits hide only when both organisations and productions are empty', () => {
  const page = getPage('production')
  const order = ['credits']
  assert.deepEqual(visibleOrder(page, order, { 'production-orgs': [], productions: [], 'production-roles': [{}] }), [])
  assert.deepEqual(visibleOrder(page, order, { 'production-orgs': [{}], productions: [] }), ['credits'])
})

test('nav links follow the section order and drop sections that are hidden', () => {
  const links = [
    { href: '#home' }, { href: '#a' }, { href: '/' }, { href: '#b' }, { href: '#c' },
  ]
  assert.deepEqual(sortLinks(links, ['c', 'a']).map((l) => l.href), ['#home', '#c', '#a', '/'])
  assert.deepEqual(sortLinks(links, []).map((l) => l.href), ['#home', '/'])
  assert.equal(links.length, 5, 'input is not mutated')
})

test('hero buttons fall back to a section that is on the page', () => {
  assert.equal(sectionHref('#projects', ['about', 'projects']), '#projects')
  assert.equal(sectionHref('#projects', ['about', 'contact']), '#about')
  assert.equal(sectionHref('projects', []), '#home')
})
