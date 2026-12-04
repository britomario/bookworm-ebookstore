export const PRICE_RANGES = [
  { value: 'u150', label: 'Under ₹150', test: (p) => p < 150 },
  { value: '150-300', label: '₹150 – ₹300', test: (p) => p >= 150 && p <= 300 },
  { value: '300-500', label: '₹300 – ₹500', test: (p) => p > 300 && p <= 500 },
  { value: 'o500', label: 'Above ₹500', test: (p) => p > 500 },
]

export const SORTS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Rating' },
  { value: 'newest', label: 'Newest' },
]

const sorters = {
  relevance: (a, b) => b.sold - a.sold,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.sold - a.sold,
  newest: (a, b) => a.addedDaysAgo - b.addedDaysAgo,
}

export function filterBooks(books, f) {
  const q = f.q.trim().toLowerCase()
  const range = PRICE_RANGES.find((r) => r.value === f.price)
  return books
    .filter((b) => {
      if (q && !`${b.title} ${b.author} ${b.publisher} ${b.category}`.toLowerCase().includes(q)) return false
      if (f.category && b.category !== f.category) return false
      if (f.brand && b.publisher !== f.brand) return false
      if (f.lang && b.language !== f.lang) return false
      if (f.format && b.format !== f.format) return false
      if (f.author && b.author !== f.author) return false
      if (f.tag && !b.tags.includes(f.tag)) return false
      if (range && !range.test(b.price)) return false
      return true
    })
    .sort(sorters[f.sort] ?? sorters.relevance)
}

export const bestsellers = (books, limit = 6) => [...books].sort(sorters.relevance).slice(0, limit)
export const newLaunches = (books, limit = 6) => [...books].sort(sorters.newest).slice(0, limit)
