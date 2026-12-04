import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import BookCover from '../components/BookCover'
import Breadcrumbs from '../components/Breadcrumbs'
import { HeartIcon } from '../components/Icons'
import { Spinner } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import { RatingInput, Stars } from '../components/Stars'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'
import { deliveryDateFor, formatDateTime, formatDeliveryDate, formatPrice } from '../utils/format'

const REVIEW_MAX = 200

function Related({ book }) {
  return (
    <li>
      <Link to={`/book/${book.id}`} className="flex gap-3 rounded p-1 hover:bg-surface-2">
        <div className="w-16 shrink-0">
          <BookCover book={book} />
        </div>
        <div className="min-w-0 text-xs">
          <p className="text-sm font-semibold leading-snug">{book.title}</p>
          <p className="text-muted">by {book.author}</p>
          <p className="mt-1 text-muted">{book.format}</p>
          <p className="mt-1 text-sm font-bold">{formatPrice(book.price)}</p>
          <p className="text-muted">
            Delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(book.deliveryDays))}</strong>
          </p>
        </div>
      </Link>
    </li>
  )
}

function Reviews({ bookId }) {
  const { reviews, addReview } = useStore()
  const list = reviews[bookId] ?? []
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
    if (rating === 0) return setError('Choose a star rating.')
    if (text.trim().length < 10) return setError('Write at least 10 characters.')
    addReview(bookId, { rating, text: text.trim() })
    setRating(0)
    setText('')
    setError('')
  }

  return (
    <section className="mt-8" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="mb-3 text-lg font-semibold">
        Reviews
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={onSubmit} noValidate>
          <div className="flex items-center justify-between text-xs text-muted">
            <label htmlFor="review-text">Leave your review</label>
            <span>
              {text.length}/{REVIEW_MAX}
            </span>
          </div>
          <textarea id="review-text" className="field mt-1 h-28 resize-y" maxLength={REVIEW_MAX} placeholder="What did you think of this book?" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-2 flex items-center justify-between">
            <RatingInput value={rating} onChange={setRating} />
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-danger">
              {error}
            </p>
          )}
        </form>
        <div>
          {list.length === 0 ? (
            <p className="text-sm text-muted">No reviews yet. Be the first to review this book.</p>
          ) : (
            <ul className="space-y-4">
              {list.map((r) => (
                <li key={r.id} className="text-sm">
                  <p className="font-semibold">{r.name}</p>
                  <p className="mt-1 text-muted">{r.text}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                    <Stars rating={r.rating} />
                    <span>{formatDateTime(r.date)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const { books, loading } = useBooks()
  const { wishlist, toggleWishlist } = useStore()

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-16 text-muted" role="status">
        <Spinner className="h-5 w-5" /> Loading book…
      </div>
    )
  }

  const book = books.find((b) => b.id === id)
  if (!book) {
    return (
      <div className="mx-auto w-full max-w-md p-10 text-center">
        <h1 className="text-xl font-semibold">Book not found</h1>
        <p className="mt-1 text-sm text-muted">This book is no longer in our catalogue.</p>
        <Link to="/" className="btn btn-primary mt-4">
          Back to the catalogue
        </Link>
      </div>
    )
  }

  const saved = wishlist.includes(book.id)
  const sameAuthor = books.filter((b) => b.author === book.author)
  const readers = sameAuthor.reduce((sum, b) => sum + b.sold, 0)
  const initials = book.author
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  const related = [
    ...books.filter((b) => b.id !== book.id && b.category === book.category),
    ...books.filter((b) => b.id !== book.id && b.category !== book.category && b.author === book.author),
    ...[...books].sort((a, b) => b.rating - a.rating).filter((b) => b.id !== book.id && b.category !== book.category),
  ]
    .filter((b, i, all) => all.findIndex((x) => x.id === b.id) === i)
    .slice(0, 3)

  return (
    <PageContainer className="py-4">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: book.category, to: `/?category=${encodeURIComponent(book.category)}` }, { label: book.title }]} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
            <div className="flex gap-3">
              <div className="w-36 sm:w-44">
                <BookCover book={book} />
              </div>
              <div className="w-36 sm:w-44">
                <BookCover book={book} variant="back" />
              </div>
            </div>

            <div className="min-w-0 text-sm">
              <h1 className="text-xl font-semibold">{book.title}</h1>
              <p className="text-muted">
                by{' '}
                <Link to={`/?author=${encodeURIComponent(book.author)}`} className="text-link underline">
                  {book.author}
                </Link>
              </p>
              <p className="mt-2 text-muted">{book.description}</p>
              <p className="mt-2 text-xs">
                Published by:{' '}
                <Link to={`/?brand=${encodeURIComponent(book.publisher)}`} className="text-link underline">
                  {book.publisher}
                </Link>
              </p>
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
              <p className="mt-3 text-2xl font-bold">{formatPrice(book.price)}</p>
              <p className="text-xs text-muted">
                Tentative delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(book.deliveryDays))}</strong>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <AddToCartButton bookId={book.id} label="Add to Cart" />
                <button type="button" className="btn btn-secondary" onClick={() => toggleWishlist(book.id)} aria-pressed={saved}>
                  <HeartIcon className="h-4 w-4" filled={saved} />
                  {saved ? 'In wishlist' : 'Add to Wishlist'}
                </button>
              </div>
              <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-xs">
                <div>
                  <dt className="text-muted">Language</dt>
                  <dd className="font-medium">{book.language}</dd>
                </div>
                <div>
                  <dt className="text-muted">Rating</dt>
                  <dd className="flex items-center gap-1 font-medium">
                    <Stars rating={book.rating} className="h-3.5 w-3.5" /> {book.rating}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Sells</dt>
                  <dd className="font-medium">{book.sold.toLocaleString('en-IN')} copies sold</dd>
                </div>
              </dl>
            </div>
          </div>

          <section className="mt-8" aria-labelledby="writer-title">
            <h2 id="writer-title" className="mb-3 text-lg font-semibold">
              About the writer
            </h2>
            <div className="flex gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-on-primary" aria-hidden="true">
                {initials}
              </div>
              <div className="text-sm">
                <p className="font-semibold">{book.author}</p>
                <p className="mt-1 text-muted">
                  {book.author} writes {book.category.toLowerCase()} titles for {book.publisher}. Their {sameAuthor.length === 1 ? 'book has' : `${sameAuthor.length} books have`} found more than {readers.toLocaleString('en-IN')} readers.
                </p>
                {sameAuthor.length > 1 && (
                  <p className="mt-1 text-xs text-muted">
                    Also by {book.author}:{' '}
                    {sameAuthor
                      .filter((b) => b.id !== book.id)
                      .map((b, i) => (
                        <span key={b.id}>
                          {i > 0 && ', '}
                          <Link to={`/book/${b.id}`} className="text-link underline">
                            {b.title}
                          </Link>
                        </span>
                      ))}
                  </p>
                )}
              </div>
            </div>
          </section>

          <Reviews bookId={book.id} />
        </div>

        <aside aria-labelledby="related-title" className="lg:border-l lg:border-line lg:pl-6">
          <h2 id="related-title" className="mb-3 text-sm font-semibold">
            Related Reads
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {related.map((b) => (
              <Related key={b.id} book={b} />
            ))}
          </ul>
        </aside>
      </div>
    </PageContainer>
  )
}
