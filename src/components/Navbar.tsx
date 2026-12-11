import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { content } from '../data/content'

const navLinks = [
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Chi Sono', href: '#chi-sono' },
  { label: 'Pacchetti', href: '#pacchetti' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#07070A]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-3">
          <span className="text-base font-bold tracking-tight text-white sm:text-lg">
            {content.brand.split(' ')[0]}{' '}
            <span className="text-[#A855F7]">{content.brand.split(' ').slice(1).join(' ')}</span>
          </span>
          <span className="hidden rounded-full border border-white/10 bg-[#111118] px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#A1A1AA] sm:inline-block">
            Video Editor
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contatti"
            className="rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#A855F7]"
          >
            Contattami
          </a>
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111118] p-2 text-[#F5F5F7] transition hover:border-[#A855F7]/50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden border-t border-white/5 bg-[#07070A]/95 md:hidden"
          >
            <div className="flex flex-col gap-3 px-6 py-5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-2 text-sm font-medium text-[#A1A1AA] transition hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#contatti"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center justify-center rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A855F7]"
              >
                Contattami
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
