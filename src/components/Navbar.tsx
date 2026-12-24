import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

interface NavbarProps {
  brand: string
  onNavigate: (sectionId: string) => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Navbar({
  brand,
  onNavigate,
  theme,
  onToggleTheme,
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
        className="mx-auto flex h-12 w-full max-w-[1680px] items-center justify-between px-5 sm:px-8"
      >
        <a
          href="#reels"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('reels')
          }}
          className={`text-[11px] font-medium tracking-[0.22em] text-[var(--ink-primary)]/80 uppercase transition-colors hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]/60 ${
            scrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {brand}
        </a>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2.5 py-1.5 text-[11px] tracking-[0.14em] text-[var(--ink-primary)] uppercase shadow-[var(--glass-shadow)] backdrop-blur-xl transition-colors duration-200 hover:border-[var(--hairline-strong)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]/60 ${
            scrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Dark</span>
            </>
          )}
        </button>
      </nav>
    </header>
  )
}
