import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { BOOKS } from '../data/books'
import { DEMO_USER } from '../data/demoUser'
import { calcTotals, MAX_QTY, pointsEarnedFor } from '../utils/pricing'

const StoreContext = createContext(null)

function read(key, initial) {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw)
  } catch {
    /* corrupted or unavailable storage: fall back to the initial value */
  }
  return typeof initial === 'function' ? initial() : initial
}

function usePersistentState(key, initial) {
  const [state, setState] = useState(() => read(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage full or unavailable: keep working in memory */
    }
  }, [key, state])
  return [state, setState]
}

// Sample order history for the demo account, so "Buy it again", recommendations and
// "cancel within 48 hours" can be tried straight away.
function seedOrders() {
  const now = Date.now()
  const make = (id, hoursAgo, lines) => {
    const items = lines.map(([bookId, qty]) => {
      const b = BOOKS.find((x) => x.id === bookId)
      return { bookId, title: b.title, author: b.author, price: b.price, qty, deliveryDays: b.deliveryDays }
    })
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    const totals = calcTotals({ subtotal })
    return {
      id,
      placedAt: now - hoursAgo * 3600000,
      items,
      address: DEMO_USER.address,
      method: 'Credit card',
      totals,
      pointsEarned: pointsEarnedFor(totals.total),
      status: 'placed',
    }
  }
  return [
    make('ORD-100342', 5, [['b27', 1]]),
    make('ORD-100288', 9 * 24, [['b01', 1]]),
    make('ORD-100231', 21 * 24, [['b11', 1], ['b03', 1]]),
  ]
}

function StoreInner({ user, children }) {
  const isDemo = user?.email === DEMO_USER.email
  const ns = `bw:${user?.email ?? 'guest'}`
  const [cart, setCart] = usePersistentState(`${ns}:cart`, [])
  const [wishlist, setWishlist] = usePersistentState(`${ns}:wishlist`, [])
  const [orders, setOrders] = usePersistentState(`${ns}:orders`, () => (isDemo ? seedOrders() : []))
  const [points, setPoints] = usePersistentState(`${ns}:points`, isDemo ? DEMO_USER.points : 0)
  const [reviews, setReviews] = usePersistentState(`${ns}:reviews`, {})
  const [savedAddress, setSavedAddress] = usePersistentState(`${ns}:address`, isDemo ? DEMO_USER.address : null)
  // Draft handed from checkout to payment: { address, couponCode, pointsToUse }
  const [checkout, setCheckout] = useState(null)

  const addToCart = useCallback(
    (id, qty = 1) =>
      setCart((items) =>
        items.some((i) => i.id === id)
          ? items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
          : [...items, { id, qty: Math.min(MAX_QTY, qty) }],
      ),
    [setCart],
  )
  const setQty = useCallback(
    (id, qty) => setCart((items) => items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i))),
    [setCart],
  )
  const removeFromCart = useCallback((id) => setCart((items) => items.filter((i) => i.id !== id)), [setCart])

  const toggleWishlist = useCallback(
    (id) => setWishlist((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])),
    [setWishlist],
  )

  const addReview = useCallback(
    (bookId, { rating, text }) => {
      const review = { id: Date.now(), name: user?.name ?? 'Reader', rating, text, date: Date.now() }
      setReviews((all) => ({ ...all, [bookId]: [review, ...(all[bookId] ?? [])] }))
    },
    [setReviews, user],
  )

  const placeOrder = useCallback(
    ({ items, address, method, totals }) => {
      const pointsEarned = pointsEarnedFor(totals.total)
      const order = {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        placedAt: Date.now(),
        items,
        address,
        method,
        totals,
        pointsEarned,
        status: 'placed',
      }
      setOrders((all) => [order, ...all])
      setCart([])
      setPoints((p) => Math.max(p - totals.points, 0) + pointsEarned)
      setSavedAddress(address)
      setCheckout(null)
      return order
    },
    [setOrders, setCart, setPoints, setSavedAddress],
  )

  const cancelOrder = useCallback(
    (id) => {
      const order = orders.find((o) => o.id === id)
      if (!order) return
      setOrders((all) => all.map((o) => (o.id === id ? { ...o, status: 'cancelled', cancelledAt: Date.now() } : o)))
      setPoints((p) => Math.max(p + order.totals.points - order.pointsEarned, 0))
    },
    [orders, setOrders, setPoints],
  )

  const value = useMemo(
    () => ({
      cart,
      cartCount: cart.reduce((sum, i) => sum + i.qty, 0),
      wishlist,
      orders,
      points,
      reviews,
      savedAddress,
      checkout,
      setCheckout,
      addToCart,
      setQty,
      removeFromCart,
      toggleWishlist,
      addReview,
      placeOrder,
      cancelOrder,
    }),
    [cart, wishlist, orders, points, reviews, savedAddress, checkout, addToCart, setQty, removeFromCart, toggleWishlist, addReview, placeOrder, cancelOrder],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// Keyed by user so each account gets its own cart, wishlist, orders and points.
export function StoreProvider({ children }) {
  const { user } = useAuth()
  return (
    <StoreInner key={user?.email ?? 'guest'} user={user}>
      {children}
    </StoreInner>
  )
}

export const useStore = () => useContext(StoreContext)
