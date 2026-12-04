import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto w-full max-w-md p-10 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-sm text-muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-4">
        Back to the catalogue
      </Link>
    </div>
  )
}
