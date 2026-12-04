import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import BookBackdrop from '../components/BookBackdrop'
import { TextField } from '../components/Field'
import { CardIcon } from '../components/Icons'
import { Spinner } from '../components/Loading'
import { useStore } from '../context/StoreContext'
import { useCartLines } from '../hooks/useCartLines'
import { submitPayment } from '../services/api'
import { formatPrice } from '../utils/format'
import { calcTotals } from '../utils/pricing'
import { formatCardNumber, formatExpiry, validatePayment } from '../utils/validators'

const METHODS = [
  { id: 'credit', label: 'Credit card' },
  { id: 'debit', label: 'Debit card' },
  { id: 'upi', label: 'UPI' },
  { id: 'wallet', label: 'Wallet' },
]
const WALLETS = ['Book Worm Wallet', 'QuickPay Wallet']
const INITIAL = { number: '', name: '', cvv: '', expiry: '', upi: '', wallet: '' }

export default function PaymentPage() {
  const navigate = useNavigate()
  const { checkout, placeOrder } = useStore()
  const { lines, subtotal, loading } = useCartLines()
  const [method, setMethod] = useState('credit')
  const [fields, setFields] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const placing = useRef(false)

  if (!placing.current && !checkout) return <Navigate to="/checkout" replace />
  if (loading && !placing.current) return null
  if (!placing.current && lines.length === 0) return <Navigate to="/cart" replace />

  const totals = calcTotals({ subtotal, couponCode: checkout?.couponCode, pointsToUse: checkout?.pointsToUse })

  const set = (key, format = (v) => v) => (e) => {
    setFields((f) => ({ ...f, [key]: format(e.target.value) }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const chooseMethod = (id) => {
    setMethod(id)
    setErrors({})
    setPayError('')
  }

  const onPay = async (e) => {
    e.preventDefault()
    const found = validatePayment(method, fields)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return document.getElementById(first)?.focus()

    setPaying(true)
    setPayError('')
    try {
      await submitPayment({ method, amount: totals.total })
      placing.current = true
      const order = placeOrder({
        items: lines.map(({ book, qty }) => ({ bookId: book.id, title: book.title, author: book.author, price: book.price, qty, deliveryDays: book.deliveryDays })),
        address: checkout.address,
        method: METHODS.find((m) => m.id === method).label,
        totals,
      })
      navigate(`/confirmation/${order.id}`, { replace: true })
    } catch {
      setPayError('The payment could not be completed. Please try again.')
      setPaying(false)
    }
  }

  const cardFields = (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField id="number" label="Card Number" inputMode="numeric" autoComplete="cc-number" placeholder="XXXX XXXX XXXX XXXX" value={fields.number} onChange={set('number', formatCardNumber)} error={errors.number} />
      <TextField id="name" label="Name on Card" autoComplete="cc-name" placeholder="Name" value={fields.name} onChange={set('name')} error={errors.name} />
      <TextField id="cvv" label="CVV" type="password" inputMode="numeric" maxLength={4} autoComplete="cc-csc" placeholder="XXX" value={fields.cvv} onChange={set('cvv', (v) => v.replace(/\D/g, ''))} error={errors.cvv} />
      <TextField id="expiry" label="Date of Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YYYY" value={fields.expiry} onChange={set('expiry', formatExpiry)} error={errors.expiry} />
    </div>
  )

  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)] items-center justify-center overflow-hidden p-4 py-10">
      <BookBackdrop />
      <form onSubmit={onPay} noValidate className="card relative w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h1 className="font-semibold">Complete Payment</h1>
          <p className="font-bold">Payable Amount: {formatPrice(totals.total)}</p>
        </div>

        <div className="grid sm:grid-cols-[150px_1fr]">
          <div role="tablist" aria-label="Payment options" aria-orientation="vertical" className="flex overflow-x-auto bg-surface-2/40 sm:flex-col sm:overflow-visible">
            {METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                id={`tab-${m.id}`}
                aria-selected={method === m.id}
                aria-controls="payment-panel"
                onClick={() => chooseMethod(m.id)}
                className={`whitespace-nowrap px-4 py-3 text-left text-sm ${method === m.id ? 'bg-surface font-semibold shadow-[inset_0_-3px_0_var(--bw-primary)] sm:shadow-[inset_3px_0_0_var(--bw-primary)]' : 'text-muted hover:text-fg'}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div id="payment-panel" role="tabpanel" aria-labelledby={`tab-${method}`} className="p-4">
            {(method === 'credit' || method === 'debit') && cardFields}
            {method === 'upi' && <TextField id="upi" label="UPI ID" autoComplete="off" placeholder="name@bank" value={fields.upi} onChange={set('upi')} error={errors.upi} />}
            {method === 'wallet' && (
              <fieldset>
                <legend className="mb-2 text-xs text-muted">Choose a wallet</legend>
                <div className="space-y-2">
                  {WALLETS.map((w, i) => (
                    <label key={w} className="flex items-center gap-2 text-sm">
                      <input id={i === 0 ? 'wallet' : undefined} type="radio" name="wallet" className="h-4 w-4 accent-[var(--bw-primary)]" checked={fields.wallet === w} onChange={() => set('wallet')({ target: { value: w } })} />
                      {w}
                    </label>
                  ))}
                </div>
                {errors.wallet && (
                  <p role="alert" className="mt-1 text-xs text-danger">
                    {errors.wallet}
                  </p>
                )}
              </fieldset>
            )}

            {payError && (
              <p role="alert" className="mt-4 rounded bg-danger/15 px-3 py-2 text-sm text-danger">
                {payError}
              </p>
            )}
            <p className="mt-4 text-xs text-muted">Demo store: no real payment is processed. Please do not enter real card details.</p>

            <div className="mt-4 flex justify-end">
              <button type="submit" className="btn btn-primary" disabled={paying}>
                {paying ? <Spinner /> : null}
                {paying ? 'Processing…' : 'Pay Now'}
                {!paying && <CardIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
