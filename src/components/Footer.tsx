import type { ContactInfo } from '../data/content'
import { buildWhatsappHref } from './ContactRow'

interface FooterProps {
  contact: ContactInfo
  selectedPackage: string | null
}

export function Footer({ contact, selectedPackage }: FooterProps) {
  const whatsappHref = buildWhatsappHref(contact, selectedPackage)

  return (
    <footer className="border-t border-[#F2F0EB]/12 bg-[#050505] px-5 py-6 sm:px-8">
      <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-3 text-[11px] tracking-[0.06em] text-[#8A8A8A] sm:flex-row">
        <p>© 2026 Giovanni Carcaci — Video Editing &amp; Post-Production</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#25D366]"
          >
            WhatsApp
          </a>
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#F2F0EB]"
          >
            Instagram
          </a>
          <span className="cursor-default text-[#8A8A8A]/70">
            Email: coming soon
          </span>
        </div>
      </div>
    </footer>
  )
}
