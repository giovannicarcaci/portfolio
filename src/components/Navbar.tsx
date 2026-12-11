import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { content } from '../data/content'

const navLinks = [
  { index: '01', label: 'Portfolio', href: '#portfolio' },
  { index: '02', label: 'Chi Sono', href: '#chi-sono' },
  { index: '03', label: 'Pacchetti', href: '#pacchetti' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#07070A]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="#"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A]"
        >
          <span className="flex h-2 w-2 rounded-full bg-[#A855F7] shadow-[0_0_10px_#A855F7]" />
          <span className="text-base font-bold tracking-tight text-white sm:text-lg">
            {content.brand.split(' ')[0]}{' '}
            <span className="text-[#A855F7]">
              {content.brand.split(' ').slice(1).join(' ')}
            </span>
          </span>
          <span className="hidden rounded-md border border-white/10 bg-[#111118] px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] text-[#A1A1AA] uppercase sm:inline-block">
            Post-Production
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group inline-flex items-baseline gap-1.5 rounded-md px-1.5 py-1 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:text-[#C084FC]"
            >
              <span className="font-mono text-[10px] text-[#A855F7]/70 transition-colors group-hover:text-[#C084FC]">
                {link.index}
              </span>
              <span>{link.label}</span>
            </a>
          ))}
          <a
            href="#contatti"
            className="rounded-xl border border-[#A855F7]/40 bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.28)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.98]"
          >
            Contattami
          </a>
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111118] p-2 text-[#F5F5F7] transition hover:border-[#A855F7]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-95 md:hidden"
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
            className="overflow-hidden border-t border-white/[0.06] bg-[#07070A]/95 md:hidden"
          >
            <div className="flex flex-col gap-2 px-6 py-5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-baseline gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-[#A1A1AA] transition hover:bg-white/5 hover:text-white"
                >
                  <span className="font-mono text-[11px] text-[#A855F7]">
                    {link.index}
                  </span>
                  <span>{link.label}</span>
                </a>
              ))}
              <a
                href="#contatti"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A855F7]"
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
