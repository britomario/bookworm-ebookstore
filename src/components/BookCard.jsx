import { Link } from 'react-router-dom'
import BookCover from './BookCover'
import { HeartIcon } from './Icons'
import { useStore } from '../context/StoreContext'
import { deliveryDateFor, formatDeliveryDate, formatPrice } from '../utils/format'

// children = optional action buttons rendered under the price (e.g. "Buy it again").
export default function BookCard({ book, children }) {
  const { wishlist, toggleWishlist } = useStore()
  const saved = wishlist.includes(book.id)

  return (
    <article className="card relative flex gap-3 p-3 text-sm">
      <Link to={`/book/${book.id}`} className="w-24 shrink-0 self-start sm:w-28" aria-label={`View ${book.title}`}>
        <BookCover book={book} />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="pr-7 font-semibold leading-snug">
          <Link to={`/book/${book.id}`} className="hover:underline">
            {book.title}
          </Link>
        </h3>
        <p className="text-muted">
          by{' '}
          <Link to={`/?author=${encodeURIComponent(book.author)}`} className="text-link underline">
            {book.author}
          </Link>
        </p>
        <p className="mt-1 line-clamp-2 text-xs text-muted">{book.description}</p>
        <p className="mt-2 text-xs font-medium">{book.format}</p>
        <p className="text-xs">
          {book.tags.map((tag, i) => (
            <span key={tag}>
              {i > 0 && ', '}
              <Link to={`/?tag=${encodeURIComponent(tag)}`} className="text-link underline">
                {tag}
              </Link>
            </span>
          ))}
        </p>
        <p className="mt-2 text-lg font-bold">{formatPrice(book.price)}</p>
        <p className="text-xs text-muted">
          Delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(book.deliveryDays))}</strong>
        </p>
        {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
      </div>
      <button
        type="button"
        onClick={() => toggleWishlist(book.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${book.title} from wishlist` : `Add ${book.title} to wishlist`}
        className={`absolute right-2 top-2 rounded p-1 ${saved ? 'text-danger' : 'text-muted hover:text-fg'}`}
      >
        <HeartIcon className="h-5 w-5" filled={saved} />
      </button>
    </article>
  )
}
