'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, useTransition } from 'react'

function moved(list, from, to) {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

const ids = (list) => list.map((item) => item.id)
const same = (a, b) => ids(a).join() === ids(b).join()

const KEY_MOVES = {
  ArrowUp: (index) => index - 1,
  ArrowDown: (index) => index + 1,
  Home: () => 0,
  End: (_index, length) => length - 1,
}

// Tiles you drag by the handle to reorder. Pointer events rather than HTML
// drag and drop, so a mouse, a finger and a pen all behave the same. The
// handle also takes the arrow keys (and Home/End); Escape cancels a drag.
//
// `onReorder` gets the ids in the new order and may resolve to
// { error }. Every move is saved at once; if a save fails, the list goes back
// to the last order the server accepted and says so.
export default function SortableList({ items, onReorder, highlight }) {
  const [order, setOrder] = useState(items)
  const [dragging, setDragging] = useState(null)
  const [status, setStatus] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const [saving, startSaving] = useTransition()
  const listRef = useRef(null)
  const dragStart = useRef(null)
  const saved = useRef(items)
  const latest = useRef(0)
  const helpId = useId()

  // A saved tile scrolls into view once, so you can see what you just edited
  useEffect(() => {
    if (!highlight) return
    listRef.current?.querySelector(`[data-id="${CSS.escape(highlight)}"]`)?.scrollIntoView({ block: 'center' })
  }, [highlight])

  function save(next) {
    const attempt = ++latest.current
    setStatus({ kind: 'saving' })
    startSaving(async () => {
      let result
      try {
        result = await onReorder(ids(next))
      } catch {
        result = { error: 'Could not reach the server.' }
      }
      // A newer move supersedes this one; only the last reply is reported
      if (attempt !== latest.current) return
      if (result?.error) {
        setOrder(saved.current)
        setStatus({ kind: 'error', text: `${result.error} The order was put back.` })
      } else {
        saved.current = next
        setStatus({ kind: 'saved' })
      }
    })
  }

  function announce(item, list) {
    const at = list.findIndex((row) => row.id === item.id)
    setAnnouncement(`${item.title}: position ${at + 1} of ${list.length}.`)
  }

  function onPointerDown(event, id) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = order
    setDragging(id)
  }

  function onPointerMove(event) {
    if (!dragging) return
    const from = order.findIndex((item) => item.id === dragging)
    const others = [...listRef.current.children].filter((_, i) => i !== from)
    // The new slot is how many other tiles sit above the pointer
    const to = others.filter((row) => {
      const box = row.getBoundingClientRect()
      return box.top + box.height / 2 < event.clientY
    }).length
    if (to !== from) setOrder(moved(order, from, to))
  }

  function endDrag(commit) {
    if (!dragging) return
    const item = order.find((row) => row.id === dragging)
    setDragging(null)
    if (!commit) {
      setOrder(dragStart.current)
      setAnnouncement('Move cancelled.')
      return
    }
    if (!same(order, dragStart.current)) {
      announce(item, order)
      save(order)
    }
  }

  function onKeyDown(event, index) {
    if (event.key === 'Escape' && dragging) {
      event.preventDefault()
      endDrag(false)
      return
    }
    const move = KEY_MOVES[event.key]
    if (!move || dragging) return
    event.preventDefault()
    const to = Math.min(order.length - 1, Math.max(0, move(index, order.length)))
    if (to === index) return
    const next = moved(order, index, to)
    setOrder(next)
    announce(order[index], next)
    save(next)
  }

  if (order.length === 0) return <p className="admin-empty">Nothing here yet.</p>

  return (
    <>
      <p id={helpId} className="visually-hidden">
        Drag the handle, or focus it and use the up and down arrow keys, Home or End to move the tile. Changes save straight away.
      </p>
      <ol ref={listRef} className={`admin-tiles${saving ? ' is-saving' : ''}`}>
        {order.map((item, index) => (
          <li
            key={item.id}
            data-id={item.id}
            className={`admin-tile-row${dragging === item.id ? ' is-dragging' : ''}${highlight === item.id ? ' is-saved' : ''}`}
          >
            <button
              type="button"
              className="drag-handle"
              aria-label={`Move ${item.title}, position ${index + 1} of ${order.length}`}
              aria-describedby={helpId}
              onPointerDown={(event) => onPointerDown(event, item.id)}
              onPointerMove={onPointerMove}
              onPointerUp={() => endDrag(true)}
              onPointerCancel={() => endDrag(false)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <svg viewBox="0 0 10 16" aria-hidden="true">
                {[3, 8, 13].map((y) => [3, 7].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" />))}
              </svg>
            </button>
            <span className="admin-tile-index" aria-hidden="true">{index + 1}</span>
            <Link href={item.href} className="admin-tile-link">
              <span className="admin-list-title">{item.title}</span>
              {item.meta && <span className="admin-list-meta">{item.meta}</span>}
            </Link>
          </li>
        ))}
      </ol>
      <p className="admin-hint admin-order-status" role="status">
        {status?.kind === 'saving' && 'Saving order…'}
        {status?.kind === 'saved' && !saving && <span className="admin-saved">Order saved</span>}
        {status?.kind === 'error' && <span className="admin-error">{status.text}</span>}
      </p>
      <p className="visually-hidden" aria-live="assertive">{announcement}</p>
    </>
  )
}
