import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Mail, X } from 'lucide-react'
import { useState } from 'react'
import { content } from '../data/content'
import { clearSpotlightCoords, updateSpotlightCoords } from './SpotlightCard'

interface ContactFooterProps {
  selectedPackage: string | null
  onClearPackage: () => void
}

export function ContactFooter({
  selectedPackage,
  onClearPackage,
}: ContactFooterProps) {
  const [copied, setCopied] = useState(false)

  const hasValidEmail =
    content.contact.email !== 'coming soon' &&
    content.contact.email.includes('@')

  const mailtoSubject = selectedPackage
    ? `Richiesta informazioni: ${selectedPackage}`
    : 'Richiesta collaborazione Video Editing'

  const mailtoHref = `mailto:${content.contact.email}?subject=${encodeURIComponent(
    mailtoSubject,
  )}`

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  }

  return (
    <footer
      id="contatti"
      className="relative border-t border-white/[0.06] bg-[#07070A] px-6 pt-20 pb-12"
    >
      <div className="mx-auto max-w-5xl">
        {/* Studio CTA Box with Spotlight Border */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={updateSpotlightCoords}
          onMouseLeave={clearSpotlightCoords}
          className="spotlight-card relative overflow-hidden rounded-3xl border border-white/12 bg-[#111118] px-6 py-12 text-center shadow-[0_0_60px_rgba(124,58,237,0.12)] sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 h-60 w-[440px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.22)_0%,transparent_70%)] blur-3xl"
          />

          <div className="relative z-10">
            <span className="inline-block font-mono text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              04 / Iniziamo un progetto
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Pronto a far crescere i tuoi video?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Scrivimi per discutere del tuo prossimo progetto, ricevere un
              preventivo rapido o impostare una collaborazione continuativa.
            </p>

            {/* Selected Package Badge */}
            <AnimatePresence>
              {selectedPackage && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#A855F7]/45 bg-[#A855F7]/15 px-4 py-1.5 text-xs font-medium text-[#E9D5FF]"
                >
                  <span>
                    Pacchetto selezionato:{' '}
                    <strong className="font-semibold text-white">
                      {selectedPackage}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearPackage}
                    aria-label="Rimuovi pacchetto selezionato"
                    className="rounded-full p-0.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary Actions */}
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              {hasValidEmail ? (
                <>
                  <a
                    href={mailtoHref}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(124,58,237,0.35)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
                  >
                    <Mail className="h-4 w-4" />
                    Invia una Email
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-[#A855F7]/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#A855F7]" />
                        Copiata
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        {content.contact.email}
                      </>
                    )}
                  </button>
                </>
              ) : (
                <div
                  aria-disabled="true"
                  className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm font-medium text-zinc-400 sm:w-auto"
                >
                  <Mail className="h-4 w-4 text-zinc-500" />
                  <span>Email: {content.contact.email}</span>
                </div>
              )}

              <a
                href={content.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#A855F7] hover:bg-[#A855F7]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 text-[#A855F7]"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                {content.contact.instagramHandle}
              </a>
            </div>
          </div>
        </motion.div>

        {/* Minimal Footer */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-8 text-xs text-zinc-500 sm:flex-row">
          <p className="font-mono text-[11px]">
            © 2026 Giovanni Carcaci — Video Editing &amp; Post-Production
          </p>
          <nav className="flex items-center gap-6">
            <a href="#portfolio" className="transition hover:text-white">
              Portfolio
            </a>
            <a href="#chi-sono" className="transition hover:text-white">
              Chi Sono
            </a>
            <a href="#pacchetti" className="transition hover:text-white">
              Pacchetti
            </a>
            <a href="#contatti" className="transition hover:text-white">
              Contatti
            </a>
          </nav>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#A855F7]/50 bg-[#111118] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_25px_rgba(168,85,247,0.3)]"
          >
            <Check className="h-4 w-4 text-[#A855F7]" />
            Email copiata!
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  )
}
