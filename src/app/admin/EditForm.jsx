'use client'

import { startTransition, useActionState, useRef, useState } from 'react'
import { coerce, fieldError } from '../../lib/content-types'
import { save } from './actions'
import { useSaveShortcut, useUnsavedChanges } from './useUnsavedChanges'

const fieldId = (field) => `field-${field.name}`

// What the form currently holds for one field, coerced like the server does
function readField(form, field) {
  const data = new FormData(form)
  return coerce(field, field.type === 'roles' ? data.getAll(field.name) : data.get(field.name))
}

function Message({ id, error, hint }) {
  return (
    <>
      {hint && <p id={`${id}-hint`} className="admin-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="admin-field-error">{error}</p>}
    </>
  )
}

const describedBy = (id, field, error) =>
  [field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

function Field({ field, defaultValue, error }) {
  const id = fieldId(field)

  if (field.type === 'checkbox') {
    return (
      <div className="admin-field">
        <label className="admin-check">
          <input id={id} type="checkbox" name={field.name} defaultChecked={defaultValue} aria-describedby={describedBy(id, field, error)} />
          {field.label}
        </label>
        <Message id={id} error={error} hint={field.hint} />
      </div>
    )
  }

  if (field.type === 'roles') {
    const other = defaultValue.filter((role) => !field.options.includes(role))
    return (
      <fieldset
        id={id}
        className={`admin-field admin-roles${error ? ' is-invalid' : ''}`}
        aria-describedby={error ? `${id}-error` : undefined}
        tabIndex={-1}
      >
        <legend>
          {field.label}
          {field.required && <span className="admin-required" aria-hidden="true"> *</span>}
          {field.required && <span className="visually-hidden"> (required)</span>}
        </legend>
        <div className="admin-role-grid">
          {field.options.map((role) => (
            <label key={role} className="admin-check">
              <input type="checkbox" name={field.name} value={role} defaultChecked={defaultValue.includes(role)} />
              {role}
            </label>
          ))}
        </div>
        <label htmlFor={`${id}-other`}>Other roles</label>
        <textarea id={`${id}-other`} name={field.name} rows={2} defaultValue={other.join('\n')} aria-describedby={`${id}-other-hint`} />
        <p id={`${id}-other-hint`} className="admin-hint">
          One per line. Each becomes a tick box from now on.{field.join && <> Shown after the ticked roles, joined with &quot;{field.join.trim()}&quot;.</>}
        </p>
        {error && <p id={`${id}-error`} className="admin-field-error">{error}</p>}
      </fieldset>
    )
  }

  const common = {
    id,
    name: field.name,
    defaultValue,
    'aria-required': field.required || undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy(id, field, error),
  }

  return (
    <div className="admin-field">
      <label htmlFor={id}>
        {field.label}
        {field.required && <span className="admin-required" aria-hidden="true"> *</span>}
        {field.required && <span className="visually-hidden"> (required)</span>}
      </label>
      {field.type === 'textarea' || field.type === 'list' ? (
        <textarea {...common} rows={field.type === 'list' ? 4 : 6} />
      ) : (
        <input
          {...common}
          type={field.type === 'number' ? 'number' : 'text'}
          inputMode={field.type === 'url' ? 'url' : undefined}
          min={field.min}
          max={field.max}
          spellCheck={field.type === 'url' || field.pattern ? false : undefined}
          autoComplete="off"
        />
      )}
      <Message id={id} error={error} hint={field.hint} />
    </div>
  )
}

// Validates in the browser with the same rules the server applies, so most
// mistakes are flagged without a round trip, and submits without React's
// automatic form reset: on a server-side error everything typed stays put.
export default function EditForm({ typeKey, id, fields, values }) {
  const [state, formAction, pending] = useActionState(save.bind(null, typeKey, id), {})
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(null)
  const formRef = useRef(null)
  const { dirty, check } = useUnsavedChanges(formRef)
  useSaveShortcut(formRef)

  const creating = id === 'new'
  // Stored values in their saved shape, so an untouched legacy value is never
  // blocked by a newer format rule (the server does the same)
  const previous = (field) => (creating ? undefined : coerce(field, values[field.name]))
  const errorsFor = (only) => {
    const found = {}
    for (const field of fields) {
      if (only && !only.includes(field.name)) continue
      const error = fieldError(field, readField(formRef.current, field), previous(field))
      if (error) found[field.name] = error
    }
    return found
  }

  // A server reply replaces the local errors only until the next submit
  const serverErrors = state?.fieldErrors && state !== submitted ? state.fieldErrors : {}
  const shown = { ...serverErrors, ...errors }
  const count = Object.keys(shown).length

  function onChange() {
    check()
    // Fields already flagged are re-checked as they are fixed
    const flagged = Object.keys(errors)
    if (flagged.length) setErrors(errorsFor(flagged))
  }

  function onSubmit(event) {
    event.preventDefault()
    const found = errorsFor()
    setErrors(found)
    setSubmitted(state)
    const first = fields.find((field) => found[field.name])
    if (first) {
      document.getElementById(fieldId(first))?.focus()
      return
    }
    // Still "dirty" until the redirect: if the server refuses, the leave
    // prompt keeps protecting what was typed. The success redirect is a
    // client-side navigation, which the prompt never intercepts.
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
      className="admin-card admin-form"
      aria-busy={pending}
    >
      {fields.map((field) => (
        <Field key={field.name} field={field} defaultValue={values[field.name]} error={shown[field.name]} />
      ))}
      <div className="admin-actions admin-sticky-actions">
        <button type="submit" disabled={pending}>
          {pending ? 'Saving…' : creating ? 'Create' : 'Save'}
        </button>
        <span className="admin-hint admin-shortcut" aria-hidden="true">Ctrl/⌘ S</span>
        <span role="status" className="admin-form-status">
          {pending
            ? null
            : count > 0
              ? <span className="admin-error">{count === 1 ? 'Fix the highlighted field.' : `Fix the ${count} highlighted fields.`}</span>
              : state?.error && state !== submitted
                ? <span className="admin-error">{state.error}</span>
                : dirty && <span className="admin-dirty">Unsaved changes</span>}
        </span>
      </div>
    </form>
  )
}
