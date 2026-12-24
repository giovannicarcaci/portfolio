import { Mail } from 'lucide-react'
import type { ContactInfo } from '../data/content'

interface ContactRowProps {
  contact: ContactInfo
  selectedPackage: string | null
  className?: string
  interactive?: boolean
}

export function buildWhatsappHref(
  contact: ContactInfo,
  selectedPackage: string | null,
): string {
  if (!selectedPackage) return contact.whatsappUrl
  const message = `Hi Giovanni! I'm reaching out from your portfolio regarding the package: ${selectedPackage}`
  return `${contact.whatsappUrl}?text=${encodeURIComponent(message)}`
}

export function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.23-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  )
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export function ContactRow({
  contact,
  selectedPackage,
  className = '',
  interactive = true,
}: ContactRowProps) {
  const whatsappHref = buildWhatsappHref(contact, selectedPackage)
  const hasValidEmail =
    contact.email !== 'coming soon' && contact.email.includes('@')

  return (
    <div
      className={`flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center ${className}`}
    >
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={interactive ? 0 : -1}
        aria-label={`WhatsApp ${contact.whatsappNumber}`}
        className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-[4px] border border-[var(--wa-border)] bg-[var(--surface-elevated)] px-5 text-xs font-medium tracking-[0.06em] text-[var(--wa-ink)] transition-colors duration-200 hover:border-[var(--wa-fill)] hover:bg-[var(--wa-fill)] hover:text-[var(--wa-hover-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wa-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)]"
      >
        <WhatsappIcon className="h-4 w-4 shrink-0 text-[var(--wa-ink)] transition-colors duration-200 group-hover:text-[var(--wa-hover-ink)]" />
        <span className="grid place-items-center whitespace-nowrap tabular-nums">
          <span className="col-start-1 row-start-1 transition-opacity duration-200 group-hover:opacity-0">
            WhatsApp
          </span>
          <span className="col-start-1 row-start-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {contact.whatsappNumber}
          </span>
        </span>
      </a>

      <a
        href={contact.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={interactive ? 0 : -1}
        className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-[4px] border border-[var(--ig-border)] bg-[var(--surface-elevated)] px-5 text-xs font-medium tracking-[0.06em] text-[var(--ig-ink)] transition-colors duration-200 hover:border-[var(--ig-fill)] hover:bg-[var(--ig-fill)] hover:font-semibold hover:text-[var(--ig-hover-ink)] hover:shadow-[0_0_24px_rgba(168,85,247,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ig-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)]"
      >
        <InstagramIcon className="h-4 w-4 shrink-0 text-[var(--ig-ink)] transition-colors duration-200 group-hover:text-[var(--ig-hover-ink)]" />
        <span className="whitespace-nowrap transition-colors duration-200 group-hover:text-[var(--ig-hover-ink)]">
          {contact.instagramHandle}
        </span>
      </a>

      {hasValidEmail ? (
        <a
          href={`mailto:${contact.email}`}
          tabIndex={interactive ? 0 : -1}
          className="inline-flex h-11 items-center justify-center gap-2.5 rounded-[4px] border border-[var(--hairline-strong)] bg-[var(--surface-elevated)] px-5 text-xs font-medium tracking-[0.06em] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--ink-primary)]/60 hover:bg-[var(--glass-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-primary)]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)]"
        >
          <Mail className="h-4 w-4 shrink-0 text-[var(--ink-primary)]/80" />
          <span className="whitespace-nowrap">{contact.email}</span>
        </a>
      ) : (
        <div
          aria-disabled="true"
          className="inline-flex h-11 cursor-not-allowed items-center justify-center gap-2.5 rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-elevated)]/60 px-5 text-xs font-medium tracking-[0.06em] text-[var(--ink-muted)]"
        >
          <Mail className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
          <span className="whitespace-nowrap">Email: coming soon</span>
        </div>
      )}
    </div>
  )
}
