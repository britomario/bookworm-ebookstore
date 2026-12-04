// Decorative illustrated background used behind the login, payment and confirmation screens.
export default function BookBackdrop() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="500" fill="#1a3a5c" />
      <circle cx="60" cy="40" r="120" fill="#16314f" />
      <circle cx="760" cy="30" r="70" fill="#a8532a" opacity="0.7" />
      <g transform="rotate(-18 190 150)">
        <rect x="120" y="90" width="150" height="110" rx="6" fill="#b3623a" />
        <rect x="132" y="102" width="126" height="86" rx="4" fill="#d9c9a3" />
        <rect x="160" y="118" width="56" height="40" fill="#8f3a2a" />
      </g>
      <rect x="560" y="0" width="70" height="120" rx="6" fill="#255a82" />
      <g transform="rotate(8 240 430)">
        <rect x="100" y="400" width="260" height="44" rx="5" fill="#215a80" />
        <rect x="100" y="444" width="260" height="38" rx="5" fill="#c58a2b" />
      </g>
      <g transform="rotate(-6 620 430)">
        <path d="M470 440c60-40 130-30 160 0 30-30 100-40 160 0v50H470z" fill="#d9c9a3" />
        <path d="M630 440v50" stroke="#a88a55" strokeWidth="3" />
      </g>
      <path d="M40 330c60-40 40-90 100-60s0 80 60 50" fill="none" stroke="#c58a2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M600 200c40-30 80 0 60 40s30 50 80 20" fill="none" stroke="#c58a2b" strokeWidth="3" strokeLinecap="round" />
      <rect x="350" y="60" width="16" height="16" fill="#c58a2b" transform="rotate(30 358 68)" />
      <rect x="690" y="330" width="14" height="14" fill="#c58a2b" transform="rotate(20 697 337)" />
      <rect x="470" y="395" width="12" height="12" fill="#a8532a" />
      <circle cx="560" cy="330" r="9" fill="#a8532a" />
    </svg>
  )
}
