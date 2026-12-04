import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import { Spinner } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import { useBooks } from '../hooks/useBooks'

export default function WritersPage() {
  const { books, loading } = useBooks()

  const writers = Object.values(
    books.reduce((acc, b) => {
      acc[b.author] ??= { name: b.author, titles: [], category: b.category }
      acc[b.author].titles.push(b.title)
      return acc
    }, {}),
  ).sort((a, b) => b.titles.length - a.titles.length || a.name.localeCompare(b.name))

  return (
    <PageContainer className="py-4">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Writers' }]} />
      <h1 className="mb-4 text-xl font-semibold">My Writers</h1>
      {loading ? (
        <div className="flex items-center gap-2 text-muted" role="status">
          <Spinner className="h-5 w-5" /> Loading writers…
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {writers.map((w) => (
            <li key={w.name}>
              <Link to={`/?author=${encodeURIComponent(w.name)}`} className="card flex items-center gap-3 p-3 hover:border-line-strong">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-on-primary" aria-hidden="true">
                  {w.name
                    .replace(/^Dr\.\s*/, '')
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')}
                </span>
                <span className="min-w-0 text-sm">
                  <span className="block truncate font-semibold">{w.name}</span>
                  <span className="block text-xs text-muted">
                    {w.category} · {w.titles.length} {w.titles.length === 1 ? 'book' : 'books'}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  )
}
