// Mock API layer. Every call is async with a small delay so the UI shows real loading states.
// Swap these functions for fetch() calls when the backend (Node + PostgreSQL) is available.
import { BOOKS } from '../data/books'
import { DEMO_USER } from '../data/demoUser'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchBooks() {
  await delay(450)
  return BOOKS
}

export async function authenticate(email, password) {
  await delay(600)
  if (email.trim().toLowerCase() !== DEMO_USER.email || password !== DEMO_USER.password) {
    throw new Error('Invalid e-mail or password.')
  }
  return { name: DEMO_USER.name, email: DEMO_USER.email }
}

// Simulated payment gateway: no real payment is ever processed.
export async function submitPayment({ method, amount }) {
  await delay(1300)
  return { ok: true, method, amount, reference: `PAY-${Date.now().toString(36).toUpperCase()}` }
}
