'use client'

import { useEffect } from 'react'
import StatusPage from '../components/shared/StatusPage'

// Shown when a page fails to render, most likely because the database is
// unreachable. "Try again" re-renders the route without a full reload.
export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage
      code="Error"
      title="Something went wrong loading this page"
      action={<button type="button" className="btn btn-primary" onClick={reset}>Try again</button>}
    >
      <p>It is probably temporary. Try again in a moment.</p>
      {error?.digest && <p className="status-digest">Reference: {error.digest}</p>}
    </StatusPage>
  )
}
