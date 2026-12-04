import { StarIcon } from './Icons'

export function Stars({ rating, className = 'h-4 w-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-warning" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={className} filled={n <= Math.round(rating)} />
      ))}
    </span>
  )
}

export function RatingInput({ value, onChange, id }) {
  return (
    <div role="radiogroup" aria-label="Your rating" id={id} className="inline-flex gap-1 text-warning">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          className="rounded p-0.5"
        >
          <StarIcon className="h-6 w-6" filled={n <= value} />
        </button>
      ))}
    </div>
  )
}
