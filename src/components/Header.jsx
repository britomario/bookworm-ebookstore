import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CartIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon, UserIcon } from './Icons'
import PageContainer from './PageContainer'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { useTheme } from '../hooks/useTheme'

const NAV = [
  { to: '/orders', label: 'My Orders' },
  { to: '/wishlist', label: 'My Wishlist' },
  { to: '/writers', label: 'My Writers' },
]

const navClass = ({ isActive }) => `rounded px-2 py-1 text-sm hover:text-link ${isActive ? 'font-semibold text-fg underline underline-offset-8' : 'text-muted'}`

function AccountMenu() {
  const { user, logout } = useAuth()
  const { points } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button type="button" className="rounded p-2 hover:bg-surface-2" aria-label="Account menu" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((v) => !v)}>
        <UserIcon />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 z-40 mt-2 w-60 p-3 text-sm shadow-xl">
          <p className="font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <p className="mt-2 rounded bg-surface-2 px-2 py-1 text-xs">
            Gift points: <strong>{points}</strong>
          </p>
          <button
            type="button"
            role="menuitem"
            className="btn btn-outline mt-3 w-full"
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const { cartCount } = useStore()
  const { theme, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <PageContainer className="flex h-14 items-center gap-2">
        <button
          type="button"
          className="rounded p-2 hover:bg-surface-2 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
        <Link to="/" className="mr-2 text-sm font-bold tracking-wide">
          Book Worm
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="rounded p-2 hover:bg-surface-2" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <Link to="/cart" className="relative rounded p-2 hover:bg-surface-2" aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}>
            <CartIcon />
            {cartCount > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-danger px-1 text-center text-[10px] font-bold leading-4 text-on-danger">{cartCount}</span>}
          </Link>
          <AccountMenu />
        </div>
      </PageContainer>
      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line px-4 py-2 sm:px-6 md:hidden">
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={({ isActive }) => `block rounded px-2 py-3 text-sm ${isActive ? 'font-semibold text-fg' : 'text-muted'}`}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
