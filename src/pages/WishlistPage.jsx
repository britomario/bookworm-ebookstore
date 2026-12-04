import { Link } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import BookCard from '../components/BookCard'
import Breadcrumbs from '../components/Breadcrumbs'
import { SkeletonGrid } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'

export default function WishlistPage() {
  const { wishlist } = useStore()
  const { books, loading } = useBooks()
  const saved = wishlist.map((id) => books.find((b) => b.id === id)).filter(Boolean)

  return (
    <PageContainer className="py-4">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Wishlist' }]} />
      <h1 className="mb-4 text-xl font-semibold">My Wishlist</h1>
      {loading && wishlist.length > 0 ? (
        <SkeletonGrid count={3} />
      ) : saved.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-muted">Tap the heart on any book to save it for later.</p>
          <Link to="/" className="btn btn-primary mt-4">
            Browse books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {saved.map((b) => (
            <BookCard key={b.id} book={b}>
              <AddToCartButton bookId={b.id} />
            </BookCard>
          ))}
        </div>
      )}
    </PageContainer>
  )
}
