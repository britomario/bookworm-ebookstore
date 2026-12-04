import { MinusIcon, PlusIcon } from './Icons'
import { MAX_QTY } from '../utils/pricing'

export default function QuantityStepper({ value, onChange, label }) {
  return (
    <div className="inline-flex items-center border-b border-line-strong text-sm" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className="p-2 disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Decrease quantity of ${label}`}>
        <MinusIcon className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="p-2 disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={`Increase quantity of ${label}`}>
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  )
}
