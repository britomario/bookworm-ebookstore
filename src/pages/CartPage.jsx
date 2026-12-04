import { Link, useNavigate } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import BookCard from '../components/BookCard'
import BookCover from '../components/BookCover'
import Breadcrumbs from '../components/Breadcrumbs'
import { TrashIcon } from '../components/Icons'
import { SkeletonGrid } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import QuantityStepper from '../components/QuantityStepper'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'
import { useCartLines } from '../hooks/useCartLines'
import { deliveryDateFor, formatDeliveryDate, formatPrice } from '../utils/format'
import { recommendFromHistory } from '../utils/orders'
import { FREE_DELIVERY_THRESHOLD } from '../utils/pricing'

export default function CartPage() {
  const navigate = useNavigate()
  const { orders, cart, setQty, removeFromCart } = useStore()
  const { books } = useBooks()
  const { lines, subtotal, count, loading } = useCartLines()
  const recommended = recommendFromHistory(books, orders, cart.map((i) => i.id), 3)
  const remaining = FREE_DELIVERY_THRESHOLD - subtotal

  return (
    <PageContainer className="py-4">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart' }]} />
      <h1 className="mb-4 text-xl font-semibold">Shopping Cart</h1>

      {loading && cart.length > 0 ? (
        <SkeletonGrid count={2} />
      ) : lines.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <p className="mt-1 text-sm text-muted">Find your next read in the catalogue.</p>
          <Link to="/" className="btn btn-primary mt-4">
            Browse books
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <ul className="space-y-3">
            {lines.map(({ book, qty }) => (
              <li key={book.id} className="card flex gap-3 p-3 text-sm">
                <Link to={`/book/${book.id}`} className="w-20 shrink-0 self-start sm:w-24" aria-label={`View ${book.title}`}>
                  <BookCover book={book} />
                </Link>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold leading-snug">
                    <Link to={`/book/${book.id}`} className="hover:underline">
                      {book.title}
                    </Link>
                  </h2>
                  <p className="text-muted">by {book.author}</p>
                  <p className="mt-1 text-xs text-muted">{book.format}</p>
                  <p className="mt-1 text-lg font-bold">{formatPrice(book.price)}</p>
                  <p className="text-xs text-muted">
                    Delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(book.deliveryDays))}</strong>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <QuantityStepper value={qty} onChange={(n) => setQty(book.id, n)} label={book.title} />
                    <button type="button" className="inline-flex items-center gap-1 text-xs text-danger hover:underline" onClick={() => removeFromCart(book.id)}>
                      <TrashIcon className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="card p-4 lg:sticky lg:top-20" aria-label="Order summary">
            <h2 className="font-semibold">Order summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">
                  Subtotal ({count} {count === 1 ? 'item' : 'items'})
                </dt>
                <dd className="font-medium">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-muted">
              {remaining > 0 ? `Add ${formatPrice(remaining)} more for free delivery.` : 'You get free delivery on this order.'}
            </p>
            <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => navigate('/checkout')}>
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}

      {recommended.length > 0 && (
        <section className="mt-10" aria-labelledby="rec-title">
          <h2 id="rec-title" className="text-lg font-semibold">
            Recommended for you
          </h2>
          <p className="mb-3 text-xs text-muted">{orders.length > 0 ? 'Based on your order history' : 'Top rated picks'}</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recommended.map((b) => (
              <BookCard key={b.id} book={b}>
                <AddToCartButton bookId={b.id} />
              </BookCard>
            ))}
          </div>
        </section>
      )}
    </PageContainer>
  )
}
