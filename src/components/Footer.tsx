import type { ContactInfo } from '../data/content'
import { hasValidEmail } from '../lib/email'
import { buildWhatsappHref } from '../lib/whatsapp'

interface FooterProps {
  contact: ContactInfo
  selectedPackage: string | null
}

export function Footer({ contact, selectedPackage }: FooterProps) {
  const whatsappHref = buildWhatsappHref(
    contact.whatsappUrl,
    selectedPackage?.replace(/^\d+\.\s*/, ''),
  )

  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--bg-cinema)] px-5 py-6 sm:px-8">
      <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-3 text-[11px] tracking-[0.06em] text-[var(--ink-secondary)] sm:flex-row">
        <p>© 2026 Giovanni Carcaci — Video Editing &amp; Post-Production</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--wa-ink)]"
          >
            WhatsApp
          </a>
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--ink-primary)]"
          >
            Instagram
          </a>
          {hasValidEmail(contact.email) && (
            <a
              href={`mailto:${contact.email}`}
              className="transition-colors hover:text-[var(--ink-primary)]"
            >
              {contact.email}
            </a>
          )}
        </div>
      </div>
    </footer>
  )
}
