import Link from 'next/link'
import { CONTENT_TYPES } from '../../../lib/content-types'
import { PAGES, adminPathOf } from '../../../lib/pages'
import { requireAdmin } from '../../../lib/session'
import AdminNav from '../AdminNav'
import { logout } from '../actions'
import '../admin.css'

export const metadata = { title: 'Admin' }

// list type -> key of the page it is edited on, e.g. productions -> production
const TYPE_PAGES = Object.fromEntries(
  CONTENT_TYPES.map((type) => [type.key, adminPathOf(type.key).split('/')[3]]),
)

// This check covers full page loads only. On client navigation Next renders
// just the segments that changed and skips this layout, so every page under
// (dash) calls requireAdmin() itself as well (see admin-auth.test.mjs).
export default async function AdminLayout({ children }) {
  await requireAdmin()

  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <Link href="/admin" className="admin-brand">Admin</Link>
        <AdminNav pages={PAGES.map(({ key, label }) => ({ key, label }))} typePages={TYPE_PAGES} />
        <div className="admin-nav-footer">
          <Link href="/" target="_blank">View site<span aria-hidden="true"> ↗</span><span className="visually-hidden"> (opens in a new tab)</span></Link>
          <form action={logout}>
            <button type="submit" className="admin-link-button">Sign out</button>
          </form>
        </div>
      </aside>
      <main id="main" className="admin-main" tabIndex={-1}>{children}</main>
    </div>
  )
}
