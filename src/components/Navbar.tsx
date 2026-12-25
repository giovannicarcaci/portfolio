import { useEffect, useState } from 'react'

interface NavbarProps {
  onGoToContacts: () => void
  isContactsActive?: boolean
}

export function Navbar({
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
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 transition-opacity duration-500 ${
        scrolled ? 'opacity-0 lg:opacity-0' : 'opacity-100'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-none mx-auto flex h-12 w-full max-w-[1680px] items-center justify-end px-4 sm:px-8"
      >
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
