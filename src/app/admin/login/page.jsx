'use client'

import { useActionState } from 'react'
import { login } from '../actions'
import '../admin.css'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {})

  return (
    <main id="main" className="admin-shell admin-centre">
      <form action={formAction} className="admin-card admin-login">
        <h1>Admin</h1>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          aria-invalid={state?.error ? true : undefined}
          aria-describedby={state?.error ? 'password-error' : undefined}
        />
        {state?.error && <p id="password-error" className="admin-error" role="alert">{state.error}</p>}
        <button type="submit" disabled={pending}>
          {pending ? 'Checking…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
