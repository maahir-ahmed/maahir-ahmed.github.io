import assert from 'node:assert/strict'
import { test } from 'node:test'
import { uniqueViolationFields } from './prisma-errors.js'

test('reads the fields from the classic engine', () => {
  assert.deepEqual(uniqueViolationFields({ code: 'P2002', meta: { target: ['slug'] } }), ['slug'])
  assert.deepEqual(uniqueViolationFields({ code: 'P2002', meta: { target: 'name' } }), ['name'])
})

test('reads the fields through the pg driver adapter', () => {
  // As thrown by @prisma/adapter-pg for a duplicate production slug
  const error = {
    code: 'P2002',
    meta: {
      modelName: 'Production',
      driverAdapterError: {
        cause: { kind: 'UniqueConstraintViolation', constraint: { index: 'Production_slug_key' }, table: 'Production' },
      },
    },
  }
  assert.deepEqual(uniqueViolationFields(error), ['slug'])
  const fields = { code: 'P2002', meta: { driverAdapterError: { cause: { constraint: { fields: ['name'] } } } } }
  assert.deepEqual(uniqueViolationFields(fields), ['name'])
})

test('anything else yields no fields', () => {
  for (const error of [null, undefined, {}, { code: 'P2025' }, { code: 'P2002' }, { code: 'P2002', meta: { driverAdapterError: { cause: { constraint: { index: 'weird' } } } } }]) {
    assert.deepEqual(uniqueViolationFields(error), [])
  }
})
