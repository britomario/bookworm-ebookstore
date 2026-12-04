import { DAY_MS } from './format'

export const CANCEL_WINDOW_MS = 48 * 60 * 60 * 1000

export function orderStatus(order, now = Date.now()) {
  if (order.status === 'cancelled') return 'Cancelled'
  const age = now - order.placedAt
  const slowest = Math.max(...order.items.map((i) => i.deliveryDays))
  if (age >= slowest * DAY_MS) return 'Delivered'
  if (age >= CANCEL_WINDOW_MS) return 'Shipped'
  return 'Processing'
}

// Orders can be cancelled within 48 hours of being placed, until they ship.
export const canCancel = (order, now = Date.now()) => orderStatus(order, now) === 'Processing'

export const cancelDeadline = (order) => order.placedAt + CANCEL_WINDOW_MS

// Books the customer already bought, most recent first (cancelled orders ignored).
export function purchasedBookIds(orders) {
  const ids = []
  for (const order of orders) {
    if (order.status === 'cancelled') continue
    for (const item of order.items) if (!ids.includes(item.bookId)) ids.push(item.bookId)
  }
  return ids
}

// Recommendations: unseen books from the categories the customer buys most, then top rated.
export function recommendFromHistory(books, orders, excludeIds = [], limit = 6) {
  const owned = new Set(purchasedBookIds(orders))
  const weight = {}
  for (const order of orders) {
    if (order.status === 'cancelled') continue
    for (const item of order.items) {
      const book = books.find((b) => b.id === item.bookId)
      if (book) weight[book.category] = (weight[book.category] ?? 0) + item.qty
    }
  }
  const pool = books.filter((b) => !owned.has(b.id) && !excludeIds.includes(b.id))
  const score = (b) => (weight[b.category] ?? 0) * 10 + b.rating
  return [...pool].sort((a, b) => score(b) - score(a)).slice(0, limit)
}
