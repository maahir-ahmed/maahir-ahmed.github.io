import { prisma } from '../lib/db'
import { PAGES } from '../lib/pages'
import { SITE_URL } from '../lib/seo'

// Built per request: productions come from the database, which is not there
// at build time
export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const pages = PAGES.map((page) => ({ url: `${SITE_URL}${page.path}` }))
  let productions = []
  try {
    productions = await prisma.production.findMany({ orderBy: { position: 'asc' }, select: { slug: true } })
  } catch (error) {
    // Still list the fixed pages rather than fail the whole sitemap
    console.error('sitemap: could not load productions', error)
  }
  return [...pages, ...productions.map(({ slug }) => ({ url: `${SITE_URL}/production/${slug}` }))]
}
