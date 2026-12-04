import { describe, expect, it } from 'vitest'
import { DAY_MS } from './format'
import { canCancel, CANCEL_WINDOW_MS, cancelDeadline, orderStatus, purchasedBookIds, recommendFromHistory } from './orders'

const HOUR_MS = 60 * 60 * 1000
const PLACED_AT = Date.UTC(2026, 0, 10, 9, 0, 0)

// Slowest item takes 5 days to arrive.
const makeOrder = (overrides = {}) => ({
  id: 'ORD-1',
  placedAt: PLACED_AT,
  items: [
    { bookId: 'a', qty: 1, deliveryDays: 3 },
    { bookId: 'b', qty: 1, deliveryDays: 5 },
  ],
  ...overrides,
})

describe('48-hour cancellation window', () => {
  it('is exactly 48 hours long', () => {
    expect(CANCEL_WINDOW_MS).toBe(48 * HOUR_MS)
  })

  it('ends 48 hours after the order was placed', () => {
    expect(cancelDeadline(makeOrder())).toBe(PLACED_AT + 48 * HOUR_MS)
  })

  it('allows cancelling right after placing the order', () => {
    expect(canCancel(makeOrder(), PLACED_AT)).toBe(true)
  })

  it('allows cancelling one millisecond before the deadline', () => {
    expect(canCancel(makeOrder(), PLACED_AT + CANCEL_WINDOW_MS - 1)).toBe(true)
  })

  it('does not allow cancelling at exactly 48 hours', () => {
    expect(canCancel(makeOrder(), PLACED_AT + CANCEL_WINDOW_MS)).toBe(false)
  })

  it('does not allow cancelling after the window has closed', () => {
    expect(canCancel(makeOrder(), PLACED_AT + 3 * DAY_MS)).toBe(false)
  })

  it('does not allow cancelling an order that is already cancelled', () => {
    expect(canCancel(makeOrder({ status: 'cancelled' }), PLACED_AT)).toBe(false)
  })

  it('does not allow cancelling once everything has been delivered, even inside the window', () => {
    const fast = makeOrder({ items: [{ bookId: 'a', qty: 1, deliveryDays: 1 }] })
    expect(canCancel(fast, PLACED_AT + 24 * HOUR_MS)).toBe(false)
  })
})

describe('orderStatus', () => {
  it('is Processing during the first 48 hours', () => {
    expect(orderStatus(makeOrder(), PLACED_AT)).toBe('Processing')
    expect(orderStatus(makeOrder(), PLACED_AT + CANCEL_WINDOW_MS - 1)).toBe('Processing')
  })

  it('becomes Shipped at 48 hours', () => {
    expect(orderStatus(makeOrder(), PLACED_AT + CANCEL_WINDOW_MS)).toBe('Shipped')
    expect(orderStatus(makeOrder(), PLACED_AT + 4 * DAY_MS)).toBe('Shipped')
  })

  it('becomes Delivered once the slowest item delivery time has elapsed', () => {
    expect(orderStatus(makeOrder(), PLACED_AT + 5 * DAY_MS - 1)).toBe('Shipped')
    expect(orderStatus(makeOrder(), PLACED_AT + 5 * DAY_MS)).toBe('Delivered')
  })

  it('reports Cancelled whatever the age of the order', () => {
    const cancelled = makeOrder({ status: 'cancelled' })
    expect(orderStatus(cancelled, PLACED_AT)).toBe('Cancelled')
    expect(orderStatus(cancelled, PLACED_AT + 30 * DAY_MS)).toBe('Cancelled')
  })

  it('treats a stored placed status as an active order', () => {
    expect(orderStatus(makeOrder({ status: 'placed' }), PLACED_AT + HOUR_MS)).toBe('Processing')
  })
})

describe('purchasedBookIds', () => {
  it('lists each book once, in order of first appearance', () => {
    const orders = [
      makeOrder({ items: [{ bookId: 'a', qty: 1 }, { bookId: 'b', qty: 1 }] }),
      makeOrder({ items: [{ bookId: 'b', qty: 2 }, { bookId: 'c', qty: 1 }] }),
    ]
    expect(purchasedBookIds(orders)).toEqual(['a', 'b', 'c'])
  })

  it('ignores cancelled orders', () => {
    const orders = [makeOrder({ status: 'cancelled', items: [{ bookId: 'x', qty: 1 }] }), makeOrder({ items: [{ bookId: 'a', qty: 1 }] })]
    expect(purchasedBookIds(orders)).toEqual(['a'])
  })

  it('returns an empty list when there are no orders', () => {
    expect(purchasedBookIds([])).toEqual([])
  })
})

describe('recommendFromHistory', () => {
  const books = [
    { id: 'r1', category: 'Romance', rating: 4.0 },
    { id: 'r2', category: 'Romance', rating: 4.1 },
    { id: 'm1', category: 'Mystery', rating: 4.9 },
    { id: 's1', category: 'Science', rating: 4.5 },
  ]
  const boughtRomance = [makeOrder({ items: [{ bookId: 'r1', qty: 2, deliveryDays: 3 }] })]

  it('prefers unseen books from the most bought category, then top rated', () => {
    expect(recommendFromHistory(books, boughtRomance).map((b) => b.id)).toEqual(['r2', 'm1', 's1'])
  })

  it('never recommends books the customer already bought', () => {
    expect(recommendFromHistory(books, boughtRomance).map((b) => b.id)).not.toContain('r1')
  })

  it('falls back to top rated books without history', () => {
    expect(recommendFromHistory(books, []).map((b) => b.id)).toEqual(['m1', 's1', 'r2', 'r1'])
  })

  it('does not let cancelled orders influence the result', () => {
    const cancelled = [makeOrder({ status: 'cancelled', items: [{ bookId: 'r1', qty: 5, deliveryDays: 3 }] })]
    expect(recommendFromHistory(books, cancelled).map((b) => b.id)).toEqual(['m1', 's1', 'r2', 'r1'])
  })

  it('honours the exclude list and the limit', () => {
    expect(recommendFromHistory(books, boughtRomance, ['s1'], 2).map((b) => b.id)).toEqual(['r2', 'm1'])
    expect(recommendFromHistory(books, boughtRomance, [], 1).map((b) => b.id)).toEqual(['r2'])
  })
})
