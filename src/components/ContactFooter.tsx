import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Mail, X } from 'lucide-react'
import { useState } from 'react'
import type { ContactInfo, Locale } from '../data/content'
import { clearSpotlightCoords, updateSpotlightCoords } from './SpotlightCard'

interface ContactFooterProps {
  locale: Locale
  contact: ContactInfo
  selectedPackage: string | null
  onClearPackage: () => void
}

const CONTACT_COPY: Record<
  Locale,
  {
    eyebrow: string
    heading: string
    desc: string
    selectedPkgLabel: string
    clearPkgAria: string
    sendEmail: string
    copiedBtn: string
    copiedToast: string
    subjectWithPkg: (pkg: string) => string
    subjectDefault: string
    whatsappWithPkg: (pkg: string) => string
    navAbout: string
    navPackages: string
    navContact: string
  }
> = {
  it: {
    eyebrow: '04 / Iniziamo un progetto',
    heading: 'Pronto a far crescere i tuoi video?',
    desc: 'Scrivimi per discutere del tuo prossimo progetto, ricevere un preventivo rapido o impostare una collaborazione continuativa.',
    selectedPkgLabel: 'Pacchetto selezionato:',
    clearPkgAria: 'Rimuovi pacchetto selezionato',
    sendEmail: 'Invia una Email',
    copiedBtn: 'Copiata',
    copiedToast: 'Email copiata!',
    subjectWithPkg: (pkg) => `Richiesta informazioni: ${pkg}`,
    subjectDefault: 'Richiesta collaborazione Video Editing',
    whatsappWithPkg: (pkg) =>
      `Ciao Giovanni! Ti contatto dal tuo portfolio per informazioni sul pacchetto: ${pkg}`,
    navAbout: 'Chi Sono',
    navPackages: 'Pacchetti',
    navContact: 'Contatti',
  },
  en: {
    eyebrow: '04 / Start a project',
    heading: 'Ready to level up your videos?',
    desc: 'Reach out to discuss your next project, get a quick quote, or set up an ongoing collaboration.',
    selectedPkgLabel: 'Selected package:',
    clearPkgAria: 'Clear selected package',
    sendEmail: 'Send an Email',
    copiedBtn: 'Copied',
    copiedToast: 'Email copied!',
    subjectWithPkg: (pkg) => `Inquiry: ${pkg}`,
    subjectDefault: 'Video Editing Collaboration Inquiry',
    whatsappWithPkg: (pkg) =>
      `Hi Giovanni! I'm reaching out from your portfolio regarding the package: ${pkg}`,
    navAbout: 'About',
    navPackages: 'Packages',
    navContact: 'Contact',
  },
}

export function ContactFooter({
  locale,
  contact,
  selectedPackage,
  onClearPackage,
}: ContactFooterProps) {
  const [copied, setCopied] = useState(false)
  const copy = CONTACT_COPY[locale]

  const hasValidEmail =
    contact.email !== 'coming soon' && contact.email.includes('@')

  const mailtoSubject = selectedPackage
    ? copy.subjectWithPkg(selectedPackage)
    : copy.subjectDefault

  const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(
    mailtoSubject,
  )}`

  const whatsappHref = selectedPackage
    ? `${contact.whatsappUrl}?text=${encodeURIComponent(
        copy.whatsappWithPkg(selectedPackage),
      )}`
    : contact.whatsappUrl

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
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
              {copy.eyebrow}
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {copy.heading}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {copy.desc}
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
                    {copy.selectedPkgLabel}{' '}
                    <strong className="font-semibold text-white">
                      {selectedPackage}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearPackage}
                    aria-label={copy.clearPkgAria}
                    className="rounded-full p-0.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary Actions */}
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/55 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#25D366] hover:bg-[#25D366] hover:shadow-[0_0_25px_rgba(37,211,102,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 shrink-0 text-[#25D366] transition-colors group-hover:text-[#07070A]"
                  aria-hidden="true"
                >
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.23-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                </svg>
                <span className="relative grid place-items-center">
                  <span className="col-start-1 row-start-1 transition-opacity duration-150 group-hover:opacity-0">
                    WhatsApp
                  </span>
                  <span className="col-start-1 row-start-1 opacity-0 transition-opacity duration-150 group-hover:text-[#07070A] group-hover:opacity-100">
                    {contact.whatsappNumber}
                  </span>
                </span>
              </a>

              {hasValidEmail ? (
                <>
                  <a
                    href={mailtoHref}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(124,58,237,0.35)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
                  >
                    <Mail className="h-4 w-4" />
                    {copy.sendEmail}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-[#A855F7]/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#A855F7]" />
                        {copy.copiedBtn}
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        {contact.email}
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
                  <span>Email: {contact.email}</span>
                </div>
              )}

              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#A855F7]/55 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#A855F7] hover:bg-[#A855F7]/15 hover:shadow-[0_0_24px_rgba(168,85,247,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] sm:w-auto"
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
                {contact.instagramHandle}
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
              {copy.navAbout}
            </a>
            <a href="#pacchetti" className="transition hover:text-white">
              {copy.navPackages}
            </a>
            <a href="#contatti" className="transition hover:text-white">
              {copy.navContact}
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
            {copy.copiedToast}
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  )
}
