'use client'

import { useFormStatus } from 'react-dom'

function DeleteButton({ label }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Deleting…' : label}
    </button>
  )
}

// Deleting is permanent, so it asks first, naming what will go
export default function DeleteForm({ action, title }) {
  return (
    <form
      action={action}
      className="admin-danger"
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) event.preventDefault()
      }}
    >
      <DeleteButton label="Delete" />
      <p className="admin-hint">Permanent. It disappears from the site straight away.</p>
    </form>
  )
}
