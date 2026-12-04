import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import BookCard from '../components/BookCard'
import { SearchIcon } from '../components/Icons'
import { SkeletonGrid } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import { SelectField } from '../components/Field'
import { CATEGORIES } from '../data/books'
import { useStore } from '../context/StoreContext'
import { useBooks } from '../hooks/useBooks'
import { bestsellers, filterBooks, newLaunches, PRICE_RANGES, SORTS } from '../utils/catalogue'
import { purchasedBookIds, recommendFromHistory } from '../utils/orders'

const FILTER_KEYS = ['q', 'category', 'brand', 'lang', 'format', 'price', 'author', 'tag']
const grid = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'

function Section({ title, subtitle, children }) {
  return (
    <section className="mb-8" aria-label={title}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle && <p className="mb-3 text-xs text-muted">{subtitle}</p>}
      {!subtitle && <div className="mb-3" />}
      <div className={grid}>{children}</div>
    </section>
  )
}

export default function CataloguePage() {
  const [params, setParams] = useSearchParams()
  const { books, loading } = useBooks()
  const { orders } = useStore()

  const f = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? '']))
  f.sort = params.get('sort') ?? 'relevance'
  const filtersActive = FILTER_KEYS.some((k) => f[k]) || f.sort !== 'relevance'

  const update = (key, value, replace = true) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace })
  }

  const query = params.toString()
  const results = useMemo(() => filterBooks(books, f), [books, query]) // f is derived from the query string
  const brands = useMemo(() => [...new Set(books.map((b) => b.publisher))].sort(), [books])
  const languages = useMemo(() => [...new Set(books.map((b) => b.language))].sort(), [books])
  const formats = useMemo(() => [...new Set(books.map((b) => b.format))].sort(), [books])
  const buyAgain = useMemo(() => purchasedBookIds(orders).map((id) => books.find((b) => b.id === id)).filter(Boolean).slice(0, 6), [orders, books])
  const recommended = useMemo(() => recommendFromHistory(books, orders, [], 6), [books, orders])

  const chip = (active) => `shrink-0 rounded-full border px-3 py-1 text-sm ${active ? 'border-primary bg-primary text-on-primary' : 'border-line-strong text-muted hover:text-fg'}`

  return (
    <PageContainer className="flex gap-6 py-4">
      <aside className="hidden w-52 shrink-0 lg:block">
        <nav aria-label="Categories" className="sticky top-20">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Categories</h2>
          <ul>
            {['', ...CATEGORIES].map((c) => (
              <li key={c || 'all'}>
                <button
                  type="button"
                  onClick={() => update('category', c, false)}
                  aria-current={f.category === c ? 'true' : undefined}
                  className={`w-full rounded px-3 py-1.5 text-left text-sm ${f.category === c ? 'bg-surface font-semibold text-fg shadow-[inset_3px_0_0_var(--bw-primary)]' : 'text-muted hover:bg-surface hover:text-fg'}`}
                >
                  {c || 'All'}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="group" aria-label="Categories">
          {['', ...CATEGORIES].map((c) => (
            <button key={c || 'all'} type="button" className={chip(f.category === c)} aria-pressed={f.category === c} onClick={() => update('category', c, false)}>
              {c || 'All'}
            </button>
          ))}
        </div>

        <form role="search" onSubmit={(e) => e.preventDefault()} className="grid grid-cols-2 gap-3 xl:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 xl:col-span-1">
            <label htmlFor="q" className="mb-1 block text-xs text-muted">
              Search
            </label>
            <div className="relative">
              <input id="q" type="search" className="field pr-9" placeholder="Search you want to read here" value={f.q} onChange={(e) => update('q', e.target.value)} />
              <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
          </div>
          <SelectField id="lang" label="Language" value={f.lang} onChange={(e) => update('lang', e.target.value)}>
            <option value="">All</option>
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </SelectField>
          <SelectField id="format" label="Format" value={f.format} onChange={(e) => update('format', e.target.value)}>
            <option value="">All</option>
            {formats.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </SelectField>
          <SelectField id="price" label="Price range" value={f.price} onChange={(e) => update('price', e.target.value)}>
            <option value="">All</option>
            {PRICE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </SelectField>
          <SelectField id="sort" label="Sort by" value={f.sort} onChange={(e) => update('sort', e.target.value === 'relevance' ? '' : e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </SelectField>
        </form>

        <div className="mt-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Browse the brands</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Brands">
            <button type="button" className={chip(!f.brand)} aria-pressed={!f.brand} onClick={() => update('brand', '', false)}>
              All brands
            </button>
            {brands.map((b) => (
              <button key={b} type="button" className={chip(f.brand === b)} aria-pressed={f.brand === b} onClick={() => update('brand', b, false)}>
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <SkeletonGrid />
          ) : filtersActive ? (
            <section aria-label="Results">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold" aria-live="polite">
                  {results.length} {results.length === 1 ? 'book' : 'books'} found
                </h2>
                {f.author && (
                  <button type="button" className={chip(true)} onClick={() => update('author', '')} aria-label={`Remove author filter ${f.author}`}>
                    Author: {f.author} ✕
                  </button>
                )}
                {f.tag && (
                  <button type="button" className={chip(true)} onClick={() => update('tag', '')} aria-label={`Remove genre filter ${f.tag}`}>
                    Genre: {f.tag} ✕
                  </button>
                )}
                <button type="button" className="text-sm text-link underline" onClick={() => setParams({}, { replace: true })}>
                  Clear all filters
                </button>
              </div>
              {results.length > 0 ? (
                <div className={grid}>
                  {results.map((b) => (
                    <BookCard key={b.id} book={b} />
                  ))}
                </div>
              ) : (
                <div className="card p-8 text-center">
                  <p className="font-semibold">No books match your filters.</p>
                  <p className="mt-1 text-sm text-muted">Try a different category, brand or search term.</p>
                  <button type="button" className="btn btn-primary mt-4" onClick={() => setParams({}, { replace: true })}>
                    Show all books
                  </button>
                </div>
              )}
            </section>
          ) : (
            <>
              {buyAgain.length > 0 && (
                <Section title="Buy it again" subtitle="From your order history">
                  {buyAgain.map((b) => (
                    <BookCard key={b.id} book={b}>
                      <AddToCartButton bookId={b.id} label="Buy it again" />
                    </BookCard>
                  ))}
                </Section>
              )}
              <Section title="Recommended for you" subtitle={orders.length > 0 ? 'Based on your order history' : 'Top rated picks'}>
                {recommended.map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </Section>
              <Section title="Bestsellers this month">
                {bestsellers(books).map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </Section>
              <Section title="New launches">
                {newLaunches(books).map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </Section>
            </>
          )}
        </div>
      </div>
    </PageContainer>
  )
}
