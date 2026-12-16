// ko 16/12/2026: "Tạo phiếu" tells, per restock line, which batch it will load from and whether that batch still has
// the planned boxes (the staff member was stopped at the machine with "Lô … không còn đủ hộp").
import test from 'node:test'
import assert from 'node:assert/strict'
import { NEW_LINE, lineInputBody, lineSupply } from '../src/admin/restock.ts'

const stock = [
  { batchId: 'old', batchCode: 'TEST-004', expiresAt: '2026-12-13T12:33:00Z', expired: true, saleBlocked: false, remaining: 82 },
  { batchId: 'b', batchCode: 'LO-NER4', expiresAt: '2026-12-22T16:59:00Z', expired: false, saleBlocked: false, remaining: 5 },
  { batchId: 'a', batchCode: 'LO-4EJ6', expiresAt: '2026-12-22T16:58:00Z', expired: false, saleBlocked: false, remaining: 4 },
  { batchId: 'gone', batchCode: 'LO-HFTD', expiresAt: '2026-12-20T16:59:00Z', expired: false, saleBlocked: false, remaining: 0 },
  { batchId: 'stop', batchCode: 'LO-STOP', expiresAt: '2026-12-21T16:59:00Z', expired: false, saleBlocked: true, remaining: 20 },
]

test('the first expiring usable batch is the default; short when it has fewer boxes than planned', () => {
  const supply = lineSupply(stock, 6)
  assert.equal(supply.batch?.code, 'LO-4EJ6')
  assert.equal(supply.short, 2)
  assert.equal(supply.better, undefined, 'no other usable batch holds 6 (expired, stopped and empty ones do not count)')
  assert.equal(lineSupply(stock, 4).short, 0)
})

test('a batch that alone covers the line is offered, and a chosen batch is used', () => {
  const more = [...stock, { batchId: 'new', batchCode: 'LO-NEW', expiresAt: '2026-12-25T16:59:00Z', expired: false, saleBlocked: false, remaining: 10 }]
  assert.equal(lineSupply(more, 6).better?.id, 'new')
  const chosen = lineSupply(more, 6, 'new')
  assert.equal(chosen.batch?.code, 'LO-NEW')
  assert.equal(chosen.short, 0)
})

test('no usable batch: the whole line is short', () => {
  assert.deepEqual(lineSupply(stock.slice(0, 1), 6), { batch: undefined, short: 6, better: undefined })
})

test('a chosen batch goes in the restock line body, none lets the server choose', () => {
  const line = { ...NEW_LINE, slotId: 's', productId: 'p', plannedQuantity: '6' }
  assert.deepEqual(lineInputBody(line), { slotId: 's', productId: 'p', plannedQuantity: 6 })
  assert.deepEqual(lineInputBody({ ...line, batchId: 'new' }), { slotId: 's', productId: 'p', plannedQuantity: 6, batchId: 'new' })
})
