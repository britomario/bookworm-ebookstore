// Generated book covers (no image files): sized with container-query units so they scale to any width.
function Motif({ id, fg }) {
  const n = parseInt(id.slice(1), 10) % 4
  const base = { position: 'absolute', background: fg }
  if (n === 0) {
    return <div style={{ ...base, opacity: 0.2, width: '60cqw', height: '60cqw', borderRadius: '50%', bottom: '-12cqw', right: '-14cqw' }} />
  }
  if (n === 1) {
    return <div style={{ ...base, opacity: 0.2, left: 0, right: 0, bottom: 0, height: '30cqw', clipPath: 'polygon(0 100%, 50% 0, 100% 100%)' }} />
  }
  if (n === 2) {
    return <div style={{ position: 'absolute', inset: 0, opacity: 0.14, background: `repeating-linear-gradient(135deg, ${fg} 0 2cqw, transparent 2cqw 9cqw)` }} />
  }
  return <div style={{ ...base, opacity: 0.16, width: '42cqw', height: '42cqw', borderRadius: '50%', top: '8cqw', left: '-10cqw' }} />
}

export default function BookCover({ book, variant = 'front', className = '' }) {
  const [from, to, fg] = book.cover
  const frame = `relative aspect-[2/3] w-full overflow-hidden rounded-[3px] shadow-lg ${className}`

  if (variant === 'back') {
    return (
      <div className={frame} style={{ containerType: 'inline-size', background: '#f7f1e3', color: '#222' }} role="img" aria-label={`Back cover of ${book.title}`}>
        <div className="flex h-full flex-col justify-between p-[9cqw]">
          <p className="italic" style={{ fontSize: '6.2cqw', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 8, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            “{book.description}”
          </p>
          <div>
            <p className="font-semibold" style={{ fontSize: '5cqw' }}>
              {book.publisher}
            </p>
            <div className="mt-[4cqw] bg-white p-[3cqw]" style={{ height: '22cqw' }}>
              <div
                className="h-full"
                style={{ background: 'repeating-linear-gradient(90deg,#111 0 1.2cqw,#fff 1.2cqw 2.2cqw,#111 2.2cqw 2.6cqw,#fff 2.6cqw 4.4cqw)' }}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={frame}
      style={{ containerType: 'inline-size', background: `linear-gradient(160deg, ${from}, ${to})`, color: fg }}
      role="img"
      aria-label={`Cover of ${book.title} by ${book.author}`}
    >
      <Motif id={book.id} fg={fg} />
      <div className="relative flex h-full flex-col items-center justify-between p-[9cqw] text-center">
        <span className="font-semibold uppercase opacity-80" style={{ fontSize: '4.6cqw', letterSpacing: '0.14em' }}>
          {book.category}
        </span>
        <span className="font-extrabold uppercase break-words" style={{ fontSize: book.title.length > 22 ? '10.5cqw' : '13cqw', lineHeight: 1.05 }}>
          {book.title}
        </span>
        <span className="font-semibold uppercase" style={{ fontSize: '6.4cqw', letterSpacing: '0.1em' }}>
          {book.author}
        </span>
      </div>
    </div>
  )
}
