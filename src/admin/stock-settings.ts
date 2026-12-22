// ĐX-4 default "Ngăn sắp hết" threshold (GET/PUT /inventory-settings, ADMIN): the number of sellable boxes at or under
// which a slot without its own threshold raises LOW_STOCK. A slot's own threshold (machine detail, slot form) wins.
import type { InventorySettings } from '../api/resources.ts'

export const STOCK_THRESHOLD_LIMITS = { min: 0, max: 1000 } as const

export function thresholdText(setting: InventorySettings): string {
  return `Mặc định: ${setting.defaultLowStockThreshold} hộp`
}

/** The typed threshold, or the message to show beside the field. */
export function parseThreshold(raw: string): { ok: true; value: number } | { ok: false; message: string } {
  const text = raw.trim()
  if (!text) return { ok: false, message: 'Vui lòng nhập ngưỡng.' }
  if (!/^\d+$/.test(text)) return { ok: false, message: 'Ngưỡng là số nguyên số hộp, ví dụ 2.' }
  const value = Number(text)
  if (value > STOCK_THRESHOLD_LIMITS.max) return { ok: false, message: `Ngưỡng tối đa ${STOCK_THRESHOLD_LIMITS.max} hộp.` }
  return { ok: true, value }
}
