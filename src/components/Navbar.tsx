import { useEffect, useState } from 'react'

interface NavbarProps {
  brand: string
  onNavigate: (sectionId: string) => void
  onGoToContacts: () => void
  isContactsActive?: boolean
}

export function Navbar({
  brand,
  onNavigate,
  onGoToContacts,
  isContactsActive = false,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 transition-all duration-500 ${
        scrolled ? 'opacity-0 lg:opacity-0' : 'opacity-100'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-12 w-full max-w-[1680px] items-center justify-between gap-2 px-4 sm:px-8"
      >
        <a
          href="#reels"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('reels')
          }}
          className={`shrink-0 whitespace-nowrap text-[10px] font-medium tracking-[0.16em] text-[var(--ink-primary)]/80 uppercase transition-colors hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]/60 sm:text-[11px] sm:tracking-[0.22em] ${
            scrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {brand}
        </a>

        <button
          type="button"
          onClick={onGoToContacts}
          aria-current={isContactsActive ? 'page' : undefined}
          className={`flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border bg-[var(--glass-bg)] px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-[var(--ink-primary)] uppercase shadow-[var(--glass-shadow)] backdrop-blur-xl transition-colors duration-200 hover:border-[var(--hairline-strong)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]/60 sm:px-3 sm:text-[11px] sm:tracking-[0.14em] ${
            isContactsActive
              ? 'border-[var(--hairline-strong)]'
              : 'border-[var(--glass-border)]'
          } ${scrolled ? 'pointer-events-none' : 'pointer-events-auto'}`}
        >
          Contacts
        </button>
      </nav>
    </header>
  )
}
