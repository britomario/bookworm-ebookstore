import { Link } from 'react-router-dom'
import PageContainer from './PageContainer'

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line bg-surface text-sm">
      <PageContainer className="grid gap-6 py-8 sm:grid-cols-3">
        <div>
          <p className="font-bold">Book Worm</p>
          <p className="mt-2 text-muted">Your neighbourhood bookstore, now online. Browse, select and buy books in a few taps.</p>
        </div>
        <nav aria-label="Footer">
          <p className="font-semibold">Your account</p>
          <ul className="mt-2 space-y-1 text-muted">
            <li>
              <Link to="/orders" className="hover:text-link hover:underline">
                My Orders
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-link hover:underline">
                My Wishlist
              </Link>
            </li>
            <li>
              <Link to="/writers" className="hover:text-link hover:underline">
                My Writers
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="font-semibold">Good to know</p>
          <ul className="mt-2 space-y-1 text-muted">
            <li>Free delivery on orders above ₹500</li>
            <li>Cancel an order within 48 hours</li>
            <li>1 gift point = ₹1 at checkout</li>
          </ul>
        </div>
      </PageContainer>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">Demo store built for a front-end capstone. No real payments are processed.</p>
    </footer>
  )
}
