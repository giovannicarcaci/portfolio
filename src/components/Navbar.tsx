import { useEffect, useState } from 'react'

interface NavbarProps {
  brand: string
  onNavigate: (sectionId: string) => void
}

export function Navbar({ brand, onNavigate }: NavbarProps) {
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
          className={`text-[11px] font-medium tracking-[0.22em] text-[#F2F0EB]/80 uppercase transition-colors hover:text-[#F2F0EB] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F2F0EB]/60 ${
            scrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {brand}
        </a>
      </nav>
    </header>
  )
}
