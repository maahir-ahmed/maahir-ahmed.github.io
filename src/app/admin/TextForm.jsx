'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { saveText } from './actions'
import { useSaveShortcut, useUnsavedChanges } from './useUnsavedChanges'

const HINTS = {
  paragraphs: 'Leave a blank line between paragraphs',
  lines: 'One per line',
  code: 'Python. Highlighted automatically.',
}

const timeOf = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// Submitted by hand rather than through <form action>: React resets a form
// after its action, which put the page's original text back in every box the
// moment "Saved" appeared (the page is not re-rendered after this action).
export default function TextForm({ pageKey, sectionKey, fields, values }) {
  const [state, formAction, pending] = useActionState(saveText.bind(null, pageKey, sectionKey), {})
  const formRef = useRef(null)
  const { dirty, check, markClean } = useUnsavedChanges(formRef)
  useSaveShortcut(formRef)

  // What was saved is the new baseline for "unsaved changes"
  useEffect(() => {
    if (state?.saved) markClean()
  }, [state, markClean])

  function onSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  let status = null
  if (pending) status = null
  else if (state?.error) status = <span className="admin-error">{state.error}</span>
  else if (dirty) status = <span className="admin-dirty">Unsaved changes</span>
  else if (state?.saved) status = <span className="admin-saved">Saved at {timeOf(state.saved)}</span>

  return (
    <form ref={formRef} onSubmit={onSubmit} onChange={check} className="admin-card admin-form" aria-busy={pending}>
      {fields.map((field) => {
        const id = `text-${field.key}`
        const hint = HINTS[field.type]
        const common = {
          id,
          name: field.key,
          defaultValue: values[field.key],
          'aria-describedby': hint ? `${id}-hint` : undefined,
        }
        // Roughly fit the text: long lines wrap at about 80 characters
        const lineCount = String(values[field.key]).split('\n')
          .reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 80)), 0)
        const rows = Math.min(16, Math.max(3, lineCount + 1))
        return (
          <div key={field.key} className="admin-field">
            <label htmlFor={id}>{field.label}</label>
            {field.type === 'text' ? (
              <input {...common} type="text" />
            ) : (
              <textarea
                {...common}
                rows={rows}
                className={field.type === 'code' ? 'admin-code' : undefined}
                spellCheck={field.type !== 'code'}
                onKeyDown={field.type === 'code' ? indentWithTab : undefined}
              />
            )}
            {hint && <p id={`${id}-hint`} className="admin-hint">{hint}{field.type === 'code' && ' Tab indents; Esc then Tab moves on.'}</p>}
          </div>
        )
      })}
      <div className="admin-actions admin-sticky-actions">
        <button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save text'}</button>
        <span className="admin-hint admin-shortcut" aria-hidden="true">Ctrl/⌘ S</span>
        <span role="status" className="admin-form-status">{status}</span>
      </div>
    </form>
  )
}

// In the code box, Tab inserts four spaces (Python indentation) instead of
// leaving the field. Escape first hands Tab back to the keyboard, so the
// field is never a keyboard trap.
function indentWithTab(event) {
  const box = event.currentTarget
  if (event.key === 'Escape') {
    box.dataset.tabExits = 'true'
    return
  }
  if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
    if (event.key !== 'Tab') delete box.dataset.tabExits
    return
  }
  if (box.dataset.tabExits) {
    delete box.dataset.tabExits
    return
  }
  event.preventDefault()
  // execCommand keeps the browser's undo history; setRangeText is the fallback
  if (!document.execCommand?.('insertText', false, '    ')) {
    box.setRangeText('    ', box.selectionStart, box.selectionEnd, 'end')
    box.dispatchEvent(new Event('input', { bubbles: true }))
  }
}
