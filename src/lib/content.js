import { cache } from 'react'
import { getContentType } from './content-types'
import { prisma } from './db'
import { highlightPython } from './highlight'
import { getPage, getSection, orderKey, sectionOrder, settingKey, visibleOrder } from './pages'
import { metadataFor, summarise } from './seo'

const byPosition = { position: 'asc' }

// cache(): a page and its generateMetadata share one query per request
export const settingsMap = cache(async () => {
  const rows = await prisma.setting.findMany()
  return Object.fromEntries(rows.map((row) => [row.key, row.value]))
})

// Multi-line settings hold one item per line.
export function lines(value) {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function paragraphs(value) {
  return String(value ?? '')
    .split(/\n\s*\n/)
    .map((para) => para.trim())
    .filter(Boolean)
}

const FORMAT = { lines, paragraphs, code: (value) => highlightPython(value) }

// Raw stored text for one section, falling back to the defaults in pages.js
export function sectionText(page, section, map) {
  return Object.fromEntries(
    section.fields.map((field) => [field.key, map[settingKey(page, section, field)] ?? field.default]),
  )
}

// Everything a public page renders: section text (formatted), order and lists
export async function getPageContent(pageKey) {
  const page = getPage(pageKey)
  const typeKeys = [...new Set(page.sections.flatMap((s) => s.lists ?? []))]
    .filter((key) => !getContentType(key).adminOnly)

  const [map, ...rows] = await Promise.all([
    settingsMap(),
    ...typeKeys.map((key) => {
      const type = getContentType(key)
      return prisma[type.model].findMany({ where: type.scope ?? {}, orderBy: byPosition, omit: type.publicOmit })
    }),
  ])

  const text = {}
  for (const section of page.sections) {
    const raw = sectionText(page, section, map)
    text[section.key] = Object.fromEntries(
      section.fields.map((field) => [field.key, (FORMAT[field.type] ?? String)(raw[field.key])]),
    )
  }

  const lists = Object.fromEntries(typeKeys.map((key, i) => [key, rows[i]]))
  return {
    order: visibleOrder(page, sectionOrder(page, map[orderKey(page)]), lists),
    text,
    lists,
  }
}

export const getProduction = cache(async (slug) => prisma.production.findUnique({ where: { slug } }))

// Raw text of one section, e.g. the hero's name and description
export async function sectionValues(pageKey, sectionKey) {
  const page = getPage(pageKey)
  return sectionText(page, getSection(page, sectionKey), await settingsMap())
}

// Title and description from the page's own hero, so they follow edits in /admin
export async function pageMetadata(pageKey) {
  const page = getPage(pageKey)
  const hero = await sectionValues(pageKey, 'hero')
  return metadataFor({ title: `${hero.name} - ${hero.subtitle}`, description: hero.description, path: page.path })
}

export async function productionMetadata(slug) {
  const production = await getProduction(slug)
  if (!production) return {}
  const name = (await sectionValues('home', 'hero')).name
  return metadataFor({
    title: `${production.event} - ${name}`,
    description: summarise(production.description) || `${production.role} at ${production.event}, ${production.date}`,
    path: `/production/${production.slug}`,
    image: production.photos[0],
  })
}
