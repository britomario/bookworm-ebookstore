import { useMemo } from 'react'
import { useStore } from '../context/StoreContext'
import { useBooks } from './useBooks'

// Cart entries joined with their book, plus the running subtotal.
export function useCartLines() {
  const { cart } = useStore()
  const { books, loading } = useBooks()

  return useMemo(() => {
    const lines = cart
      .map((item) => ({ ...item, book: books.find((b) => b.id === item.id) }))
      .filter((line) => line.book)
    const subtotal = lines.reduce((sum, line) => sum + line.book.price * line.qty, 0)
    const count = lines.reduce((sum, line) => sum + line.qty, 0)
    return { lines, subtotal, count, loading }
  }, [cart, books, loading])
}
