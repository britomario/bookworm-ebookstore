import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import BookBackdrop from '../components/BookBackdrop'
import { TextField } from '../components/Field'
import { Spinner } from '../components/Loading'
import { useAuth } from '../context/AuthContext'
import { DEMO_USER } from '../data/demoUser'
import { validateLogin } from '../utils/validators'

export default function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const from = location.state?.from
  if (user) return <Navigate to={from ? `${from.pathname}${from.search}` : '/'} replace />

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
    setServerError('')
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validateLogin(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }
    setLoading(true)
    try {
      await login(form.email, form.password)
    } catch (err) {
      setServerError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <BookBackdrop />
      <main className="card relative w-full max-w-sm p-6 shadow-2xl">
        <h1 className="text-2xl font-bold">Book Worm</h1>
        <p className="mt-1 text-sm text-muted">Sign in to browse and buy books.</p>

        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
          <TextField id="email" label="E-mail" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="At least 6 characters" value={form.password} onChange={set('password')} error={errors.password} />
          {serverError && (
            <p role="alert" className="rounded bg-danger/15 px-3 py-2 text-sm text-danger">
              {serverError}
            </p>
          )}
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading && <Spinner />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 rounded bg-surface-2 p-3 text-xs">
          <p className="font-semibold">Demo account</p>
          <p className="mt-1 text-muted">
            {DEMO_USER.email} · {DEMO_USER.password}
          </p>
          <button type="button" className="btn btn-outline mt-2 w-full" onClick={() => setForm({ email: DEMO_USER.email, password: DEMO_USER.password })}>
            Fill in demo account
          </button>
        </div>
      </main>
    </div>
  )
}
