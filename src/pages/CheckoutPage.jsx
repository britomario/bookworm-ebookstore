import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BookBackdrop from '../components/BookBackdrop'
import BookCover from '../components/BookCover'
import Breadcrumbs from '../components/Breadcrumbs'
import { SelectField, TextField } from '../components/Field'
import { CardIcon } from '../components/Icons'
import { SkeletonGrid } from '../components/Loading'
import PageContainer from '../components/PageContainer'
import QuantityStepper from '../components/QuantityStepper'
import { useStore } from '../context/StoreContext'
import { useCartLines } from '../hooks/useCartLines'
import { deliveryDateFor, formatDeliveryDate, formatPrice } from '../utils/format'
import { calcTotals, COUPONS } from '../utils/pricing'
import { validateAddress } from '../utils/validators'

const EMPTY = { firstName: '', lastName: '', address: '', email: '', city: '', pin: '', phoneCode: '+91', phone: '', state: '', country: 'India' }
const COUNTRIES = ['India', 'Brazil', 'United States', 'United Kingdom']
const CODES = ['+91', '+55', '+1', '+44']

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { points, savedAddress, checkout, setCheckout, setQty, removeFromCart } = useStore()
  const { lines, subtotal, loading } = useCartLines()

  const [address, setAddress] = useState(() => checkout?.address ?? EMPTY)
  const [useSaved, setUseSaved] = useState(false)
  const [errors, setErrors] = useState({})
  const [couponInput, setCouponInput] = useState(checkout?.couponCode ?? '')
  const [couponCode, setCouponCode] = useState(checkout?.couponCode ?? '')
  const [couponMsg, setCouponMsg] = useState(null)
  const [redeem, setRedeem] = useState(Boolean(checkout?.pointsToUse))

  const totals = calcTotals({ subtotal, couponCode, pointsToUse: redeem ? points : 0 })

  const set = (key) => (e) => {
    setAddress((a) => ({ ...a, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const toggleSaved = (checked) => {
    setUseSaved(checked)
    setErrors({})
    setAddress(checked && savedAddress ? { ...savedAddress } : EMPTY)
  }

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase()
    const coupon = COUPONS[code]
    if (!coupon) {
      setCouponCode('')
      return setCouponMsg({ ok: false, text: 'This coupon code is not valid.' })
    }
    if (subtotal < coupon.minSubtotal) {
      setCouponCode('')
      return setCouponMsg({ ok: false, text: `Add ${formatPrice(coupon.minSubtotal - subtotal)} more to use this coupon.` })
    }
    setCouponCode(code)
    setCouponInput(code)
    setCouponMsg({ ok: true, text: `${code} applied: ${coupon.label}.` })
  }

  const onPay = (e) => {
    e.preventDefault()
    const found = validateAddress(address)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return document.getElementById(first)?.focus()
    setCheckout({ address, couponCode, pointsToUse: totals.points })
    navigate('/payment')
  }

  if (loading) {
    return (
      <PageContainer className="py-4">
        <SkeletonGrid count={2} />
      </PageContainer>
    )
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-md p-10 text-center">
        <h1 className="text-xl font-semibold">Nothing to check out</h1>
        <p className="mt-1 text-sm text-muted">Add a book to your cart first.</p>
        <Link to="/" className="btn btn-primary mt-4">
          Browse books
        </Link>
      </div>
    )
  }

  const itemsLabel = lines.reduce((n, l) => n + l.qty, 0)

  return (
    <PageContainer className="py-4">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="mb-3 text-xl font-semibold">Checkout</h1>

      <ul className="card divide-y divide-line">
        {lines.map(({ book, qty }) => (
          <li key={book.id} className="flex gap-3 p-3 text-sm sm:gap-4 sm:p-4">
            <div className="w-16 shrink-0 self-start sm:w-24">
              <BookCover book={book} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug">{book.title}</p>
              <p className="text-muted">by {book.author}</p>
              <p className="mt-1 text-lg font-bold">{formatPrice(book.price)}</p>
              <p className="text-xs text-muted">
                Delivery by <strong className="text-fg">{formatDeliveryDate(deliveryDateFor(book.deliveryDays))}</strong>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <QuantityStepper value={qty} onChange={(n) => setQty(book.id, n)} label={book.title} />
                <button type="button" className="text-xs text-danger hover:underline" onClick={() => removeFromCart(book.id)}>
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={onPay} noValidate className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="card p-4" aria-labelledby="address-title">
          <h2 id="address-title" className="mb-3 font-semibold">
            Address
          </h2>
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={useSaved} onChange={(e) => toggleSaved(e.target.checked)} disabled={!savedAddress} className="h-4 w-4 accent-[var(--bw-primary)]" />
            Use saved address
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="firstName" label="First Name" autoComplete="given-name" placeholder="First Name" value={address.firstName} onChange={set('firstName')} error={errors.firstName} />
            <TextField id="lastName" label="Last Name" autoComplete="family-name" placeholder="Last Name" value={address.lastName} onChange={set('lastName')} error={errors.lastName} />
            <TextField id="address" label="Address" autoComplete="street-address" placeholder="Address Line 1" value={address.address} onChange={set('address')} error={errors.address} className="sm:col-span-2" />
            <TextField id="email" label="E-mail" type="email" autoComplete="email" placeholder="e-mail" value={address.email} onChange={set('email')} error={errors.email} />
            <TextField id="city" label="City" autoComplete="address-level2" placeholder="City" value={address.city} onChange={set('city')} error={errors.city} />
            <TextField id="pin" label="Pin" inputMode="numeric" autoComplete="postal-code" placeholder="000000" value={address.pin} onChange={set('pin')} error={errors.pin} />
            <div>
              <label htmlFor="phone" className="mb-1 block text-xs text-muted">
                Phone Number
              </label>
              <div className="flex gap-2">
                <select id="phoneCode" aria-label="Country code" className="field w-24" value={address.phoneCode} onChange={set('phoneCode')}>
                  {CODES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" className="field" placeholder="1234567890" value={address.phone} onChange={set('phone')} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : undefined} />
              </div>
              {errors.phone && (
                <p id="phone-error" role="alert" className="mt-1 text-xs text-danger">
                  {errors.phone}
                </p>
              )}
            </div>
            <TextField id="state" label="State" autoComplete="address-level1" placeholder="State" value={address.state} onChange={set('state')} error={errors.state} />
            <SelectField id="country" label="Country" autoComplete="country-name" value={address.country} onChange={set('country')}>
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectField>
          </div>
        </section>

        <section className="card flex gap-4 p-4" aria-labelledby="total-title">
          <div className="relative hidden w-24 shrink-0 overflow-hidden rounded sm:block">
            <BookBackdrop />
          </div>
          <div className="min-w-0 flex-1 text-sm">
            <h2 id="total-title" className="mb-3 font-semibold">
              Grand Total
            </h2>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-muted">
                  Price ({itemsLabel} {itemsLabel === 1 ? 'item' : 'items'})
                </dt>
                <dd>{formatPrice(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tax</dt>
                <dd>{formatPrice(totals.tax)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery Charges</dt>
                <dd>{totals.delivery === 0 ? 'Free' : formatPrice(totals.delivery)}</dd>
              </div>
            </dl>

            <div className="mt-3 border-t border-line pt-3">
              <label htmlFor="coupon" className="sr-only">
                Coupon code
              </label>
              <div className="flex gap-2">
                <input id="coupon" className="field" placeholder="Apply Coupon" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
                <button type="button" className="btn btn-primary" onClick={applyCoupon}>
                  Apply
                </button>
              </div>
              {!couponMsg && <p className="mt-1 text-xs text-muted">Try WELCOME100 on orders above ₹300.</p>}
              {couponMsg && (
                <p role="status" className={`mt-1 text-xs ${couponMsg.ok ? 'text-success' : 'text-danger'}`}>
                  {couponMsg.text}
                </p>
              )}
            </div>

            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--bw-primary)]" checked={redeem} onChange={(e) => setRedeem(e.target.checked)} disabled={points === 0} />
              <span>
                Redeem gift points
                <span className="block text-xs text-muted">
                  {points} points available · 1 point = ₹1
                </span>
              </span>
            </label>

            <dl className="mt-3 space-y-2 border-t border-line pt-3">
              {totals.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Discount</dt>
                  <dd className="text-success">−{formatPrice(totals.discount)}</dd>
                </div>
              )}
              {totals.points > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Gift points</dt>
                  <dd className="text-success">−{formatPrice(totals.points)}</dd>
                </div>
              )}
              <div className="flex justify-between text-base font-bold">
                <dt>Total Amount</dt>
                <dd>{formatPrice(totals.total)}</dd>
              </div>
            </dl>

            <button type="submit" className="btn btn-primary mt-4 w-full">
              Pay Now
              <CardIcon className="h-4 w-4" />
            </button>
          </div>
        </section>
      </form>
    </PageContainer>
  )
}
