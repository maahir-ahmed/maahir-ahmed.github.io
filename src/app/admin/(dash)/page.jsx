import Link from 'next/link'
import { PAGES } from '../../../lib/pages'
import { requireAdmin } from '../../../lib/session'

export default async function AdminHome() {
  await requireAdmin()

  return (
    <>
      <div className="admin-header">
        <h1>Pages</h1>
        {/* A plain link: the export is a route handler, not a page to prefetch */}
        <a href="/admin/export" className="admin-link-button" download>Export backup (JSON)</a>
      </div>
      <div className="admin-grid">
        {PAGES.map((page) => (
          <Link key={page.key} href={`/admin/pages/${page.key}`} className="admin-card admin-tile">
            <span className="admin-tile-label">{page.label}</span>
            <span className="admin-tile-count">{page.path}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
