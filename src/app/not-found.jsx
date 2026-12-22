import Link from 'next/link'
import StatusPage from '../components/shared/StatusPage'

export const metadata = { title: 'Page not found - Maahir Ahmed' }

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="This page doesn't exist"
      action={<Link href="/production" className="btn btn-primary">See all productions</Link>}
    >
      <p>The link may be old, or the page may have moved.</p>
    </StatusPage>
  )
}
