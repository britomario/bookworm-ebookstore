import { useState } from 'react'
import { Link } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import BookCover from '../components/BookCover'
import Breadcrumbs from '../components/Breadcrumbs'
import Modal from '../components/Modal'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'
import { formatDateTime, formatPrice } from '../utils/format'
import { canCancel, cancelDeadline, orderStatus } from '../utils/orders'

const STATUS_STYLE = {
  Processing: 'border-warning text-warning',
  Shipped: 'border-link text-link',
  Delivered: 'border-success text-success',
  Cancelled: 'border-danger text-danger',
}

export default function OrdersPage() {
  const { orders, cancelOrder } = useStore()
  const { books } = useBooks()
  const [toCancel, setToCancel] = useState(null)

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Orders' }]} />
      <h1 className="mb-1 text-xl font-semibold">My Orders</h1>
      <p className="mb-4 text-xs text-muted">Buy your favourites again in one tap. Orders can be cancelled within 48 hours of purchase.</p>

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold">No orders yet</p>
          <p className="mt-1 text-sm text-muted">Once you buy a book, it will show up here.</p>
          <Link to="/" className="btn btn-primary mt-4">
            Browse books
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const status = orderStatus(order)
            return (
              <li key={order.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-surface-2/40 px-4 py-3 text-xs">
                  <div>
                    <p className="text-muted">Order placed</p>
                    <p className="font-medium">{formatDateTime(order.placedAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted">Total</p>
                    <p className="font-medium">{formatPrice(order.totals.total)}</p>
                  </div>
                  <div>
                    <p className="text-muted">Order #</p>
                    <p className="font-medium">{order.id}</p>
                  </div>
                  <span className={`ml-auto rounded-full border px-3 py-0.5 font-semibold ${STATUS_STYLE[status]}`}>{status}</span>
                </div>

                <ul className="divide-y divide-line">
                  {order.items.map((item) => {
                    const book = books.find((b) => b.id === item.bookId)
                    return (
                      <li key={item.bookId} className="flex gap-3 p-4 text-sm">
                        <div className="w-14 shrink-0 self-start sm:w-16">{book && <BookCover book={book} />}</div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-snug">
                            <Link to={`/book/${item.bookId}`} className="hover:underline">
                              {item.title}
                            </Link>
                          </p>
                          <p className="text-xs text-muted">by {item.author}</p>
                          <p className="mt-1 text-xs">
                            {formatPrice(item.price)} × {item.qty}
                          </p>
                          <div className="mt-2">
                            <AddToCartButton bookId={item.bookId} label="Buy it again" className="btn btn-primary" />
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                {status !== 'Cancelled' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-xs">
                    {canCancel(order) ? (
                      <>
                        <p className="text-muted">Free cancellation until {formatDateTime(cancelDeadline(order))}.</p>
                        <button type="button" className="btn btn-outline" onClick={() => setToCancel(order)}>
                          Cancel order
                        </button>
                      </>
                    ) : (
                      <p className="text-muted">The 48-hour cancellation window for this order has closed.</p>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {toCancel && (
        <Modal title={`Cancel order ${toCancel.id}?`} onClose={() => setToCancel(null)}>
          <p className="text-sm text-muted">
            Your order of {formatPrice(toCancel.totals.total)} will be cancelled
            {toCancel.totals.points > 0 ? ` and ${toCancel.totals.points} gift points will be returned to you` : ''}. This cannot be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setToCancel(null)}>
              Keep order
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                cancelOrder(toCancel.id)
                setToCancel(null)
              }}
            >
              Cancel order
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
