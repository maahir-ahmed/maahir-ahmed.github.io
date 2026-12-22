'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { clearFailures, clientKeyFrom, recordFailure, throttle, verifyPassword } from '../../lib/auth'
import { coerce, fieldErrors, getContentType, present } from '../../lib/content-types'
import { prisma } from '../../lib/db'
import { uniqueViolationFields } from '../../lib/prisma-errors'
import { adminPathOf, getPage, getSection, orderKey, sectionOrder, settingKey } from '../../lib/pages'
import { endSession, requireAdmin, startSession } from '../../lib/session'

async function clientKey() {
  return clientKeyFrom(await headers())
}

export async function login(_prev, formData) {
  const key = await clientKey()
  if (!throttle(key)) {
    return { error: 'Too many failed attempts. Try again in 15 minutes.' }
  }

  const stored = process.env.ADMIN_PASSWORD_HASH
  if (!stored) return { error: 'Admin password is not configured on the server.' }

  if (!verifyPassword(String(formData.get('password') ?? ''), stored)) {
    recordFailure(key)
    return { error: 'Incorrect password.' }
  }

  clearFailures(key)
  await startSession()
  redirect('/admin')
}

export async function logout() {
  await endSession()
  redirect('/admin/login')
}

const UNAVAILABLE = 'Could not save: the database did not respond. Nothing you typed was lost; try again.'

// Returns { error, fieldErrors } on a problem (the form keeps what was typed),
// or redirects back to the list with ?saved=<id> so the tile can be marked.
export async function save(typeKey, id, _prev, formData) {
  await requireAdmin()

  const type = getContentType(typeKey)
  if (!type) return { error: 'Unknown content type.' }
  const where = { id, ...(type.scope ?? {}) }

  const data = {}
  for (const field of type.fields) {
    const raw = field.type === 'roles' ? formData.getAll(field.name) : formData.get(field.name)
    data[field.name] = coerce(field, raw)
  }

  let savedId = id
  try {
    // Scoped like reorder(), so an id from another section of a shared table
    // can't be edited through the wrong form. Missing = deleted in another tab.
    const previous = id === 'new' ? undefined : await prisma[type.model].findFirst({ where })
    if (id !== 'new' && !previous) return { error: 'Not found. It may have been deleted in another tab.' }

    const errors = fieldErrors(type, data, previous ?? undefined)
    if (Object.keys(errors).length) return { error: Object.values(errors).join('. '), fieldErrors: errors }

    for (const field of type.fields) {
      if (field.type === 'roles') await addRoleChoices(present(field, data[field.name]))
    }

    if (id === 'new') {
      // New items go to the end of their list
      const { _max } = await prisma[type.model].aggregate({ where: type.scope ?? {}, _max: { position: true } })
      data.position = (_max.position ?? -1) + 1
      const row = await prisma[type.model].create({ data: { ...data, ...(type.scope ?? {}) }, select: { id: true } })
      savedId = row.id
    } else {
      const { count } = await prisma[type.model].updateMany({ where, data })
      if (count === 0) return { error: 'Not found. It may have been deleted in another tab.' }
    }
  } catch (error) {
    if (error?.code === 'P2002') {
      const names = uniqueViolationFields(error)
      const field = type.fields.find((f) => names.includes(f.name))
      if (!field) return { error: 'That slug or name is already used by another item.' }
      const message = `${field.label} is already used by another item`
      return { error: message, fieldErrors: { [field.name]: message } }
    }
    console.error('admin save failed', error)
    return { error: UNAVAILABLE }
  }

  redirect(`${adminPathOf(typeKey)}?saved=${encodeURIComponent(savedId)}`)
}

// Any role typed into "Other roles" becomes a tick box from then on
async function addRoleChoices(names) {
  if (names.length === 0) return
  const { _max } = await prisma.role.aggregate({ _max: { position: true } })
  const start = (_max.position ?? -1) + 1
  await prisma.role.createMany({
    data: names.map((name, i) => ({ name, position: start + i })),
    skipDuplicates: true,
  })
}

export async function remove(typeKey, id) {
  await requireAdmin()

  const type = getContentType(typeKey)
  if (!type) return

  // deleteMany: scoped like save(), and a row already gone is not an error
  await prisma[type.model].deleteMany({ where: { id, ...(type.scope ?? {}) } })
  redirect(`${adminPathOf(typeKey)}?deleted=1`)
}

const isIdList = (ids) => Array.isArray(ids) && ids.every((id) => typeof id === 'string')

const ORDER_FAILED = 'Could not save the new order.'

// Dragged tiles: ids in their new order. Scoped, so a stray id from another
// list can never be moved. Resolves to { ok } or { error } for the list's
// status line; a failure puts the tiles back.
export async function reorder(typeKey, ids) {
  await requireAdmin()

  const type = getContentType(typeKey)
  if (!type || !isIdList(ids)) return { error: ORDER_FAILED }

  try {
    await prisma.$transaction(
      ids.map((id, position) =>
        prisma[type.model].updateMany({ where: { id, ...(type.scope ?? {}) }, data: { position } }),
      ),
    )
  } catch (error) {
    console.error('admin reorder failed', error)
    return { error: ORDER_FAILED }
  }
  return { ok: true }
}

export async function reorderSections(pageKey, keys) {
  await requireAdmin()

  const page = getPage(pageKey)
  if (!page || !isIdList(keys)) return { error: ORDER_FAILED }

  // Only accept an exact rearrangement of the page's movable sections
  const movable = sectionOrder(page)
  if (keys.length !== movable.length || !movable.every((key) => keys.includes(key))) {
    return { error: 'The sections changed since this page loaded. Reload and try again.' }
  }

  const key = orderKey(page)
  const value = keys.join(',')
  try {
    await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } })
  } catch (error) {
    console.error('admin section reorder failed', error)
    return { error: ORDER_FAILED }
  }
  return { ok: true }
}

export async function saveText(pageKey, sectionKey, _prev, formData) {
  await requireAdmin()

  const page = getPage(pageKey)
  const section = getSection(page, sectionKey)
  if (!section) return { error: 'Unknown section.' }

  try {
    await prisma.$transaction(
      section.fields.map((field) => {
        const key = settingKey(page, section, field)
        const value = String(formData.get(field.key) ?? '').replace(/\r\n/g, '\n')
        return prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } })
      }),
    )
  } catch (error) {
    console.error('admin text save failed', error)
    return { error: UNAVAILABLE }
  }

  return { saved: Date.now() }
}
