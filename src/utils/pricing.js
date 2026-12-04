export const TAX_RATE = 0.12
export const FREE_DELIVERY_THRESHOLD = 500
export const DELIVERY_CHARGE = 40
export const MAX_QTY = 10

export const COUPONS = {
  WELCOME100: { amount: 100, minSubtotal: 300, label: '₹100 off on orders above ₹300' },
}

// 1 gift point = ₹1. Points can never push the payable amount below zero.
export function calcTotals({ subtotal, couponCode = '', pointsToUse = 0 }) {
  const tax = Math.round(subtotal * TAX_RATE)
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE
  const coupon = COUPONS[couponCode]
  const discount = coupon && subtotal >= coupon.minSubtotal ? coupon.amount : 0
  const beforePoints = Math.max(subtotal + tax + delivery - discount, 0)
  const points = Math.min(Math.max(Math.floor(pointsToUse), 0), beforePoints)
  return { subtotal, tax, delivery, discount, points, total: beforePoints - points }
}

export const pointsEarnedFor = (total) => Math.floor(total / 20)
