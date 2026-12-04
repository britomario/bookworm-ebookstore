import { useEffect, useState } from 'react'
import { fetchBooks } from '../services/api'

let cache = null

export function useBooks() {
  const [books, setBooks] = useState(cache ?? [])
  const [loading, setLoading] = useState(cache === null)

  useEffect(() => {
    if (cache) return undefined
    let alive = true
    fetchBooks().then((data) => {
      cache = data
      if (alive) {
        setBooks(data)
        setLoading(false)
      }
    })
    return () => {
      alive = false
    }
  }, [])

  return { books, loading }
}
