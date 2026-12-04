const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export const formatPrice = (amount) => `₹${inr.format(amount)}`

export const DAY_MS = 24 * 60 * 60 * 1000

export const deliveryDateFor = (days, from = Date.now()) => new Date(from + days * DAY_MS)

// "Mon, 21 Jul"
export function formatDeliveryDate(date) {
  const d = new Date(date)
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'short' })
  const day = d.toLocaleDateString('en-GB', { day: '2-digit' })
  const month = d.toLocaleDateString('en-GB', { month: 'short' })
  return `${weekday}, ${day} ${month}`
}

export const formatDateTime = (timestamp) =>
  new Date(timestamp).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
