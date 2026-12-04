import { describe, expect, it } from 'vitest'
import { calcTotals, COUPONS, DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, pointsEarnedFor, TAX_RATE } from './pricing'

describe('calcTotals', () => {
  it('adds 12% tax and the flat delivery charge below the free delivery threshold', () => {
    expect(calcTotals({ subtotal: 200 })).toEqual({
      subtotal: 200,
      tax: 24,
      delivery: 40,
      discount: 0,
      points: 0,
      total: 264,
    })
  })

  it('rounds the tax to the nearest rupee', () => {
    // 299 * 0.12 = 35.88
    expect(calcTotals({ subtotal: 299 }).tax).toBe(36)
    // 101 * 0.12 = 12.12
    expect(calcTotals({ subtotal: 101 }).tax).toBe(12)
  })

  it('exposes the documented constants', () => {
    expect(TAX_RATE).toBe(0.12)
    expect(DELIVERY_CHARGE).toBe(40)
    expect(FREE_DELIVERY_THRESHOLD).toBe(500)
  })

  describe('free delivery threshold', () => {
    it('charges delivery one rupee below the threshold', () => {
      const totals = calcTotals({ subtotal: FREE_DELIVERY_THRESHOLD - 1 })
      expect(totals.delivery).toBe(DELIVERY_CHARGE)
      expect(totals.total).toBe(499 + 60 + 40)
    })

    it('makes delivery free exactly at the threshold', () => {
      const totals = calcTotals({ subtotal: FREE_DELIVERY_THRESHOLD })
      expect(totals.delivery).toBe(0)
      expect(totals.total).toBe(500 + 60)
    })

    it('keeps delivery free above the threshold', () => {
      expect(calcTotals({ subtotal: 1200 }).delivery).toBe(0)
    })

    it('charges nothing at all for an empty cart', () => {
      expect(calcTotals({ subtotal: 0 })).toEqual({ subtotal: 0, tax: 0, delivery: 0, discount: 0, points: 0, total: 0 })
    })
  })

  describe('coupon WELCOME100', () => {
    it('is defined as ₹100 off for orders from ₹300', () => {
      expect(COUPONS.WELCOME100).toMatchObject({ amount: 100, minSubtotal: 300 })
    })

    it('applies at exactly the minimum subtotal', () => {
      // 300 + 36 tax + 40 delivery - 100
      expect(calcTotals({ subtotal: 300, couponCode: 'WELCOME100' })).toMatchObject({ discount: 100, total: 276 })
    })

    it('is ignored one rupee below the minimum subtotal', () => {
      // 299 + 36 tax + 40 delivery
      expect(calcTotals({ subtotal: 299, couponCode: 'WELCOME100' })).toMatchObject({ discount: 0, total: 375 })
    })

    it('is ignored when the code is unknown or empty', () => {
      expect(calcTotals({ subtotal: 400, couponCode: 'NOPE' }).discount).toBe(0)
      expect(calcTotals({ subtotal: 400, couponCode: '' }).discount).toBe(0)
      expect(calcTotals({ subtotal: 400 }).discount).toBe(0)
    })

    it('combines with free delivery', () => {
      // 500 + 60 tax + 0 delivery - 100
      expect(calcTotals({ subtotal: 500, couponCode: 'WELCOME100' })).toMatchObject({ delivery: 0, discount: 100, total: 460 })
    })
  })

  describe('gift points', () => {
    // subtotal 400 -> 400 + 48 tax + 40 delivery = 488 before points
    it('subtracts 1 rupee per point', () => {
      expect(calcTotals({ subtotal: 400, pointsToUse: 100 })).toMatchObject({ points: 100, total: 388 })
    })

    it('never pushes the payable amount below zero', () => {
      expect(calcTotals({ subtotal: 400, pointsToUse: 1000 })).toMatchObject({ points: 488, total: 0 })
    })

    it('ignores negative points', () => {
      expect(calcTotals({ subtotal: 400, pointsToUse: -50 })).toMatchObject({ points: 0, total: 488 })
    })

    it('drops the fractional part of the points', () => {
      expect(calcTotals({ subtotal: 400, pointsToUse: 10.9 })).toMatchObject({ points: 10, total: 478 })
    })

    it('is applied after the coupon, with both reducing the total', () => {
      // 500 + 60 tax - 100 coupon = 460, then 250 points
      expect(calcTotals({ subtotal: 500, couponCode: 'WELCOME100', pointsToUse: 250 })).toMatchObject({
        discount: 100,
        points: 250,
        total: 210,
      })
    })

    it('caps the points at the amount left after the coupon', () => {
      // 300 + 36 tax + 40 delivery - 100 coupon = 276
      expect(calcTotals({ subtotal: 300, couponCode: 'WELCOME100', pointsToUse: 500 })).toMatchObject({ points: 276, total: 0 })
    })
  })
})

describe('pointsEarnedFor', () => {
  it('earns 1 point per full ₹20 paid', () => {
    expect(pointsEarnedFor(0)).toBe(0)
    expect(pointsEarnedFor(19)).toBe(0)
    expect(pointsEarnedFor(20)).toBe(1)
    expect(pointsEarnedFor(39)).toBe(1)
    expect(pointsEarnedFor(40)).toBe(2)
    expect(pointsEarnedFor(1441)).toBe(72)
  })
})
