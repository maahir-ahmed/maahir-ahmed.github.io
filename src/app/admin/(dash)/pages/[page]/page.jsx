import Link from 'next/link'
import { notFound } from 'next/navigation'
import { settingsMap } from '../../../../../lib/content'
import { getPage, getSection, orderKey, sectionOrder } from '../../../../../lib/pages'
import { requireAdmin } from '../../../../../lib/session'
import { reorderSections } from '../../../actions'
import SortableList from '../../../SortableList'

export const dynamic = 'force-dynamic'

export default async function PageSections({ params }) {
  await requireAdmin()
  const { page: pageKey } = await params
  const page = getPage(pageKey)
  if (!page) notFound()

  const map = await settingsMap()
  const href = (section) => `/admin/pages/${page.key}/${section.key}`
  const pinned = page.sections.filter((section) => section.pinned)
  const tiles = sectionOrder(page, map[orderKey(page)]).map((key) => {
    const section = getSection(page, key)
    return { id: key, title: section.label, href: href(section), meta: section.shared ? 'Shared by all pages' : '' }
  })

  return (
    <>
      <div className="admin-header">
        <h1>{page.label}</h1>
        <Link href={page.path} target="_blank" className="admin-link-button">View page<span aria-hidden="true"> ↗</span><span className="visually-hidden"> (opens in a new tab)</span></Link>
      </div>

      <p className="admin-hint admin-lead">Drag the sections into the order they appear on the page, or focus a handle and use the arrow keys. Open one to edit it. A section whose list is empty is hidden on the site until it has an item.</p>

      <ol className="admin-tiles">
        {pinned.map((section) => (
          <li key={section.key} className="admin-tile-row is-pinned">
            <span className="drag-handle" aria-hidden="true" />
            <span className="admin-tile-index" aria-hidden="true" />
            <Link href={href(section)} className="admin-tile-link">
              <span className="admin-list-title">{section.label}</span>
              <span className="admin-list-meta">Always first</span>
            </Link>
          </li>
        ))}
      </ol>
      <SortableList items={tiles} onReorder={reorderSections.bind(null, page.key)} />
    </>
  )
}
