import { describe, expect, it } from 'vitest'
import { digitsOnly, formatCardNumber, formatExpiry, isEmail, validateAddress, validateLogin, validatePayment } from './validators'

// Fixed clock: 15 June 2026.
const NOW = new Date(2026, 5, 15)

const validAddress = () => ({
  firstName: 'Demo',
  lastName: 'Reader',
  address: '42 Library Lane',
  email: 'demo@bookworm.com',
  city: 'Mumbai',
  pin: '400001',
  phone: '9876543210',
  state: 'Maharashtra',
})

const validCard = () => ({ number: '4111 1111 1111 1111', name: 'Test Reader', cvv: '123', expiry: '12/2030', upi: '', wallet: '' })

describe('helpers', () => {
  it('isEmail accepts well formed addresses and trims spaces', () => {
    expect(isEmail('demo@bookworm.com')).toBe(true)
    expect(isEmail('  demo@bookworm.com  ')).toBe(true)
  })

  it('isEmail rejects malformed addresses', () => {
    for (const bad of ['demo', 'demo@', '@bookworm.com', 'demo@bookworm', 'de mo@bookworm.com']) {
      expect(isEmail(bad)).toBe(false)
    }
  })

  it('digitsOnly strips everything that is not a digit', () => {
    expect(digitsOnly('+91 98765-43210')).toBe('919876543210')
  })

  it('formatCardNumber groups digits by four and caps at 16 digits', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111-1111 abc 1111 1111 9999')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('41111')).toBe('4111 1')
    expect(formatCardNumber('')).toBe('')
  })

  it('formatExpiry inserts the slash after the month and caps at MM/YYYY', () => {
    expect(formatExpiry('1')).toBe('1')
    expect(formatExpiry('12')).toBe('12')
    expect(formatExpiry('122')).toBe('12/2')
    expect(formatExpiry('122030')).toBe('12/2030')
    expect(formatExpiry('1220301')).toBe('12/2030')
  })
})

describe('validateLogin', () => {
  it('accepts a valid e-mail and password', () => {
    expect(validateLogin({ email: 'demo@bookworm.com', password: 'bookworm123' })).toEqual({})
  })

  it('requires both fields', () => {
    expect(validateLogin({ email: '  ', password: '' })).toEqual({
      email: 'Enter your e-mail address.',
      password: 'Enter your password.',
    })
  })

  it('rejects an invalid e-mail and a short password', () => {
    expect(validateLogin({ email: 'demo', password: '12345' })).toEqual({
      email: 'Enter a valid e-mail address.',
      password: 'Password must have at least 6 characters.',
    })
  })

  it('accepts a password of exactly 6 characters', () => {
    expect(validateLogin({ email: 'a@b.co', password: '123456' })).toEqual({})
  })
})

describe('validateAddress', () => {
  it('accepts a complete address', () => {
    expect(validateAddress(validAddress())).toEqual({})
  })

  it('reports every missing field, with the error keyed by field id', () => {
    const empty = { firstName: '', lastName: '', address: '', email: '', city: '', pin: '', phone: '', state: '' }
    expect(Object.keys(validateAddress(empty))).toEqual(['firstName', 'lastName', 'address', 'email', 'city', 'pin', 'phone', 'state'])
  })

  it('treats whitespace-only text fields as empty', () => {
    const errors = validateAddress({ ...validAddress(), firstName: '   ', city: ' ' })
    expect(errors).toEqual({ firstName: 'First name is required.', city: 'City is required.' })
  })

  it('validates the e-mail format', () => {
    expect(validateAddress({ ...validAddress(), email: 'not-an-email' })).toEqual({ email: 'Enter a valid e-mail address.' })
  })

  it('accepts a PIN of 4 to 8 digits only', () => {
    for (const pin of ['1234', '400001', '12345678']) {
      expect(validateAddress({ ...validAddress(), pin }).pin).toBeUndefined()
    }
    for (const pin of ['123', '123456789', 'abc123', '40 001']) {
      expect(validateAddress({ ...validAddress(), pin }).pin).toBe('Enter a 4 to 8 digit PIN / ZIP code.')
    }
  })

  it('accepts a phone number of 7 to 12 digits, ignoring separators', () => {
    for (const phone of ['9876543210', '98765 43210', '+91 98765-43210', '1234567']) {
      expect(validateAddress({ ...validAddress(), phone }).phone).toBeUndefined()
    }
    for (const phone of ['123456', '1234567890123', 'abc']) {
      expect(validateAddress({ ...validAddress(), phone }).phone).toBe('Enter a valid phone number.')
    }
  })
})

describe('validatePayment', () => {
  describe.each(['credit', 'debit'])('%s card', (method) => {
    it('accepts valid card details, with or without spaces in the number', () => {
      expect(validatePayment(method, validCard(), NOW)).toEqual({})
      expect(validatePayment(method, { ...validCard(), number: '4111111111111111' }, NOW)).toEqual({})
    })

    it('reports every empty field', () => {
      const errors = validatePayment(method, { number: '', name: '', cvv: '', expiry: '', upi: '', wallet: '' }, NOW)
      expect(Object.keys(errors)).toEqual(['number', 'name', 'cvv', 'expiry'])
    })

    it('requires exactly 16 digits in the card number', () => {
      expect(validatePayment(method, { ...validCard(), number: '4111 1111 1111 111' }, NOW).number).toBe('Enter the 16-digit card number.')
      expect(validatePayment(method, { ...validCard(), number: '4111 1111 1111 1111 1' }, NOW).number).toBe('Enter the 16-digit card number.')
    })

    it('requires a name on the card', () => {
      expect(validatePayment(method, { ...validCard(), name: '  ' }, NOW).name).toBe('Enter the name on the card.')
    })

    it('accepts a CVV of 3 or 4 digits only', () => {
      for (const cvv of ['123', '1234']) expect(validatePayment(method, { ...validCard(), cvv }, NOW).cvv).toBeUndefined()
      for (const cvv of ['12', '12345', 'abc']) expect(validatePayment(method, { ...validCard(), cvv }, NOW).cvv).toBe('Enter the 3 or 4 digit CVV.')
    })

    it('requires the expiry in MM/YYYY format', () => {
      for (const expiry of ['6/2030', '06/30', '062030', '06-2030']) {
        expect(validatePayment(method, { ...validCard(), expiry }, NOW).expiry).toBe('Use the format MM/YYYY.')
      }
    })

    it('rejects months outside 01 to 12', () => {
      for (const expiry of ['00/2030', '13/2030']) {
        expect(validatePayment(method, { ...validCard(), expiry }, NOW).expiry).toBe('Month must be between 01 and 12.')
      }
    })

    it('rejects a card that expired in a previous month or year', () => {
      expect(validatePayment(method, { ...validCard(), expiry: '05/2026' }, NOW).expiry).toBe('This card has expired.')
      expect(validatePayment(method, { ...validCard(), expiry: '12/2025' }, NOW).expiry).toBe('This card has expired.')
    })

    it('accepts a card that expires in the current month', () => {
      expect(validatePayment(method, { ...validCard(), expiry: '06/2026' }, NOW).expiry).toBeUndefined()
    })
  })

  describe('upi', () => {
    it('accepts a valid UPI id and trims spaces', () => {
      expect(validatePayment('upi', { upi: 'name@bank' }, NOW)).toEqual({})
      expect(validatePayment('upi', { upi: ' demo.reader-1@okbank ' }, NOW)).toEqual({})
    })

    it('rejects malformed UPI ids', () => {
      for (const upi of ['', 'name', 'a@bank', 'name@b', 'name@bank1', '@bank']) {
        expect(validatePayment('upi', { upi }, NOW)).toEqual({ upi: 'Enter a valid UPI ID, e.g. name@bank.' })
      }
    })

    it('does not validate card fields', () => {
      expect(validatePayment('upi', { upi: 'name@bank', number: '', name: '', cvv: '', expiry: '' }, NOW)).toEqual({})
    })
  })

  describe('wallet', () => {
    it('requires a wallet to be chosen', () => {
      expect(validatePayment('wallet', { wallet: '' }, NOW)).toEqual({ wallet: 'Choose a wallet.' })
    })

    it('accepts a chosen wallet', () => {
      expect(validatePayment('wallet', { wallet: 'Book Worm Wallet' }, NOW)).toEqual({})
    })
  })

  it('returns no errors for an unknown payment method', () => {
    expect(validatePayment('cheque', {}, NOW)).toEqual({})
  })
})
