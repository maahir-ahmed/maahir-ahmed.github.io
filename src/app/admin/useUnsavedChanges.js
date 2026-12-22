'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const LEAVE = 'You have unsaved changes. Leave this page without saving them?'

const snapshot = (form) => (form ? JSON.stringify([...new FormData(form).entries()]) : '')

// Tracks whether a form differs from how it was loaded (or last saved), and
// while it does, asks before the tab closes or a link navigates away. Editing
// a field back to its old value counts as clean again.
//
// Links are caught in the capture phase on window, ahead of Next's <Link>
// handler, so client-side navigation is guarded as well as full page loads.
// Browser back/forward inside the app is not covered: Next gives no hook.
export function useUnsavedChanges(formRef) {
  const [dirty, setDirty] = useState(false)
  const initial = useRef(null)

  useEffect(() => {
    initial.current = snapshot(formRef.current)
  }, [formRef])

  const check = useCallback(() => {
    setDirty(snapshot(formRef.current) !== initial.current)
  }, [formRef])

  const markClean = useCallback(() => {
    initial.current = snapshot(formRef.current)
    setDirty(false)
  }, [formRef])

  useEffect(() => {
    if (!dirty) return undefined

    const onBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return // new tab or window
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return
      if (link.getAttribute('href').startsWith('#')) return
      if (!window.confirm(LEAVE)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    window.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      window.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  return { dirty, check, markClean }
}

// Ctrl+S / Cmd+S submits the form instead of saving the web page
export function useSaveShortcut(formRef) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() !== 's' || !(event.metaKey || event.ctrlKey) || event.altKey) return
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [formRef])
}
