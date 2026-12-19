import test from 'node:test'
import assert from 'node:assert/strict'
import { notificationHint, notificationTypeLabel, notificationWorkOrderLine } from '../src/admin/notifications.ts'

test('BE #162: a work order notice names the kind of work', () => {
  assert.equal(notificationTypeLabel({ type: 'WORK_ORDER_DONE', workOrderType: 'MAINTENANCE' }), 'Phiếu bảo trì hoàn tất')
  assert.equal(notificationTypeLabel({ type: 'WORK_ORDER_CANCELLED', workOrderType: 'INCIDENT' }), 'Phiếu sự cố bị hủy')
  assert.equal(notificationTypeLabel({ type: 'WORK_ORDER_ASSIGNED', workOrderType: 'RESTOCK' }), 'Được giao việc nạp hàng')
  assert.equal(notificationTypeLabel({ type: 'WORK_ORDER_SYSTEM_CREATED', workOrderType: 'INCIDENT' }), 'Hệ thống tạo phiếu sự cố')
  // Without the kind (older rows) or for other notices, the label stays as before.
  assert.equal(notificationTypeLabel({ type: 'WORK_ORDER_DONE' }), 'Phiếu hoàn tất')
  assert.equal(notificationTypeLabel({ type: 'ALERT', workOrderType: 'INCIDENT' }), 'Cảnh báo máy')
})

test('BE #162: the linked work order as it is now, and no "giao việc" once someone has it', () => {
  assert.equal(notificationWorkOrderLine({ workOrderCode: 'WO-1', workOrderType: 'MAINTENANCE', workOrderStatus: 'IN_PROGRESS', assigneeName: 'Lê Văn A' }), 'WO-1 · Bảo trì · Đang thực hiện · Lê Văn A')
  assert.equal(notificationWorkOrderLine({ workOrderCode: 'WO-2', workOrderType: 'INCIDENT', workOrderStatus: 'OPEN', assigneeName: null }), 'WO-2 · Sự cố · Chưa phân công')
  assert.equal(notificationWorkOrderLine({ workOrderCode: null }), undefined)
  assert.equal(notificationHint({ type: 'ALERT', workOrderStatus: 'OPEN', assigneeName: null }), 'Mở cảnh báo để giao việc')
  assert.equal(notificationHint({ type: 'ALERT', workOrderStatus: 'ASSIGNED', assigneeName: 'Lê Văn A' }), 'Mở cảnh báo')
  assert.equal(notificationHint({ type: 'WORK_ORDER_DECLINED', workOrderStatus: 'ASSIGNED', assigneeName: 'B' }), 'Mở phiếu')
  assert.equal(notificationHint({ type: 'WORK_ORDER_DONE' }), 'Mở phiếu')
})
