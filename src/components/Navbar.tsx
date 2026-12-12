import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import type { Locale } from '../data/content'

interface NavbarProps {
  brand: string
  locale: Locale
  onLocaleChange: (locale: Locale) => void
}

const NAV_COPY: Record<
  Locale,
  {
    links: { index: string; label: string; href: string }[]
    cta: string
    openMenu: string
    closeMenu: string
    langLabel: string
  }
> = {
  it: {
    links: [
      { index: '01', label: 'Portfolio', href: '#portfolio' },
      { index: '02', label: 'Chi Sono', href: '#chi-sono' },
      { index: '03', label: 'Pacchetti', href: '#pacchetti' },
    ],
    cta: 'Contattami',
    openMenu: 'Apri menu',
    closeMenu: 'Chiudi menu',
    langLabel: 'Seleziona lingua',
  },
  en: {
    links: [
      { index: '01', label: 'Portfolio', href: '#portfolio' },
      { index: '02', label: 'About', href: '#chi-sono' },
      { index: '03', label: 'Packages', href: '#pacchetti' },
    ],
    cta: 'Contact Me',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    langLabel: 'Select language',
  },
}

const LOCALES: Locale[] = ['it', 'en']

function LocaleToggle({
  locale,
  onLocaleChange,
  ariaLabel,
}: {
  locale: Locale
  onLocaleChange: (locale: Locale) => void
  ariaLabel: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-lg border border-white/10 bg-[#111118] p-0.5"
    >
      {LOCALES.map((item, idx) => {
        const isActive = locale === item
        return (
          <div key={item} className="flex items-center">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="mx-0.5 text-[10px] text-white/20 select-none"
              >
                |
              </span>
            )}
            <button
              type="button"
              onClick={() => onLocaleChange(item)}
              aria-pressed={isActive}
              className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] ${
                isActive
                  ? 'bg-[#7C3AED] text-white shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {item.toUpperCase()}
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function Navbar({ brand, locale, onLocaleChange }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const copy = NAV_COPY[locale]

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#07070A]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="#"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A]"
        >
          <span className="flex h-2 w-2 rounded-full bg-[#A855F7] shadow-[0_0_10px_#A855F7]" />
          <span className="text-base font-bold tracking-tight text-white sm:text-lg">
            {brand.split(' ')[0]}{' '}
            <span className="text-[#A855F7]">
              {brand.split(' ').slice(1).join(' ')}
            </span>
          </span>
          <span className="hidden rounded-md border border-white/10 bg-[#111118] px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] text-[#A1A1AA] uppercase sm:inline-block">
            Post-Production
          </span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {copy.links.map((link) => (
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
          <LocaleToggle
            locale={locale}
            onLocaleChange={onLocaleChange}
            ariaLabel={copy.langLabel}
          />
          <a
            href="#contatti"
            className="rounded-xl border border-[#A855F7]/40 bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.28)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.98]"
          >
            {copy.cta}
          </a>
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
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
              {copy.links.map((link) => (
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
              <div className="flex items-center justify-between px-2 py-2">
                <span className="font-mono text-[11px] tracking-wider text-[#A1A1AA] uppercase">
                  {copy.langLabel}
                </span>
                <LocaleToggle
                  locale={locale}
                  onLocaleChange={onLocaleChange}
                  ariaLabel={copy.langLabel}
                />
              </div>
              <a
                href="#contatti"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A855F7]"
              >
                {copy.cta}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
