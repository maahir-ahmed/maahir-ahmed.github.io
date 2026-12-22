'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Sidebar page links, marking the page being edited. An item's form
// (/admin/<type>/<id>) belongs to the page whose section holds that list:
// `typePages` maps each list type to that page's key.
export default function AdminNav({ pages, typePages }) {
  const pathname = usePathname()
  const [, , first, second] = pathname.split('/')
  const currentKey = first === 'pages' ? second : typePages[first]

  return (
    <nav aria-label="Pages">
      {pages.map((page) => (
        <Link
          key={page.key}
          href={`/admin/pages/${page.key}`}
          aria-current={page.key === currentKey ? 'page' : undefined}
        >
          {page.label}
        </Link>
      ))}
    </nav>
  )
}
