import { useEffect, useState } from 'react'
import { CartIcon, CheckIcon } from './Icons'
import { useStore } from '../context/StoreContext'

export default function AddToCartButton({ bookId, label = 'Add to cart', className = 'btn btn-primary' }) {
  const { addToCart } = useStore()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return undefined
    const timer = setTimeout(() => setAdded(false), 1800)
    return () => clearTimeout(timer)
  }, [added])

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        addToCart(bookId)
        setAdded(true)
      }}
    >
      {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
      <span aria-live="polite">{added ? 'Added' : label}</span>
    </button>
  )
}
