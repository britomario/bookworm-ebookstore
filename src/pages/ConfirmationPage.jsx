import { Link, Navigate, useParams } from 'react-router-dom'
import BookBackdrop from '../components/BookBackdrop'
import BookCover from '../components/BookCover'
import { ArrowRightIcon, CheckIcon } from '../components/Icons'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'
import { deliveryDateFor, formatDeliveryDate, formatPrice } from '../utils/format'

export default function ConfirmationPage() {
  const { orderId } = useParams()
  const { orders } = useStore()
  const { books } = useBooks()
  const order = orders.find((o) => o.id === orderId)

  if (!order) return <Navigate to="/orders" replace />

  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)] items-center justify-center overflow-hidden p-4 py-10">
      <BookBackdrop />
      <section className="card relative w-full max-w-xl p-6 text-center shadow-2xl" aria-labelledby="done-title">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-success text-on-success">
          <CheckIcon className="h-6 w-6" />
        </div>
        <h1 id="done-title" className="mt-3 font-medium" role="status">
          Your purchase of the following reads is successful
        </h1>
        <p className="mt-1 text-xs text-muted">
          Order {order.id} · Total {formatPrice(order.totals.total)} · You earned {order.pointsEarned} gift points
        </p>

        <ul className="mt-5 grid gap-4 text-left text-sm sm:grid-cols-2">
          {order.items.map((item) => {
            const book = books.find((b) => b.id === item.bookId)
            return (
              <li key={item.bookId} className="flex gap-3">
                {book && (
                  <div className="w-16 shrink-0 self-start">
                    <BookCover book={book} />
                  </div>
                )}
                <div className="min-w-0 text-xs">
                  <p className="text-sm font-semibold leading-snug">{item.title}</p>
                  <p className="text-muted">by {item.author}</p>
                  <p className="mt-1 text-sm font-bold">
                    {formatPrice(item.price)} × {item.qty}
                  </p>
                  <p className="text-muted">
                    Delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(item.deliveryDays, order.placedAt))}</strong>
                  </p>
                </div>
              </li>
            )
          })}
        </ul>

        <p className="mt-5 text-xs text-muted">Changed your mind? You can cancel this order within 48 hours from My Orders.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn btn-primary">
            Continue your Shopping
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link to="/orders" className="btn btn-outline">
            View my orders
          </Link>
        </div>
      </section>
    </div>
  )
}
