export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

export const digitsOnly = (value) => value.replace(/\D/g, '')

export const formatCardNumber = (value) =>
  digitsOnly(value)
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()

// MM/YYYY, inserting the slash as the user types
export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 6)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function validateLogin({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Enter your e-mail address.'
  else if (!isEmail(email)) errors.email = 'Enter a valid e-mail address.'
  if (!password) errors.password = 'Enter your password.'
  else if (password.length < 6) errors.password = 'Password must have at least 6 characters.'
  return errors
}

export function validateAddress(a) {
  const errors = {}
  if (!a.firstName.trim()) errors.firstName = 'First name is required.'
  if (!a.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!a.address.trim()) errors.address = 'Address is required.'
  if (!a.email.trim()) errors.email = 'E-mail is required.'
  else if (!isEmail(a.email)) errors.email = 'Enter a valid e-mail address.'
  if (!a.city.trim()) errors.city = 'City is required.'
  if (!/^\d{4,8}$/.test(a.pin.trim())) errors.pin = 'Enter a 4 to 8 digit PIN / ZIP code.'
  if (!/^\d{7,12}$/.test(digitsOnly(a.phone))) errors.phone = 'Enter a valid phone number.'
  if (!a.state.trim()) errors.state = 'State is required.'
  return errors
}

export function validatePayment(method, f, now = new Date()) {
  const errors = {}
  if (method === 'credit' || method === 'debit') {
    if (digitsOnly(f.number).length !== 16) errors.number = 'Enter the 16-digit card number.'
    if (!f.name.trim()) errors.name = 'Enter the name on the card.'
    if (!/^\d{3,4}$/.test(f.cvv)) errors.cvv = 'Enter the 3 or 4 digit CVV.'
    const match = /^(\d{2})\/(\d{4})$/.exec(f.expiry)
    if (!match) errors.expiry = 'Use the format MM/YYYY.'
    else {
      const month = Number(match[1])
      const year = Number(match[2])
      const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)
      if (month < 1 || month > 12) errors.expiry = 'Month must be between 01 and 12.'
      else if (expired) errors.expiry = 'This card has expired.'
    }
  } else if (method === 'upi') {
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(f.upi.trim())) errors.upi = 'Enter a valid UPI ID, e.g. name@bank.'
  } else if (method === 'wallet') {
    if (!f.wallet) errors.wallet = 'Choose a wallet.'
  }
  return errors
}
