import { motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import type { Locale, PackageItem } from '../data/content'
import { clearSpotlightCoords, updateSpotlightCoords } from './SpotlightCard'

interface PackagesProps {
  locale: Locale
  packages: PackageItem[]
  onSelectPackage: (packageName: string) => void
}

const PACKAGES_COPY: Record<
  Locale,
  {
    eyebrow: string
    heading: string
    desc: string
    featuredBadge: string
    studioPick: string
    format: string
    quoteLabel: string
    cta: string
  }
> = {
  it: {
    eyebrow: '03 / Servizi & Collaborazioni',
    heading: 'Pacchetti su misura',
    desc: 'Scegli la soluzione più adatta al tuo canale o al tuo brand. Ogni progetto viene rifinito con attenzione a ritmo, audio e color.',
    featuredBadge: 'Più richiesto',
    studioPick: 'Studio Pick',
    format: 'Format',
    quoteLabel: 'Preventivo',
    cta: 'Richiedi questo pacchetto',
  },
  en: {
    eyebrow: '03 / Services & Collaborations',
    heading: 'Tailored Packages',
    desc: 'Choose the right fit for your channel or brand. Every project is crafted with precision across pacing, audio, and color.',
    featuredBadge: 'Most Popular',
    studioPick: 'Studio Pick',
    format: 'Format',
    quoteLabel: 'Quote',
    cta: 'Request this package',
  },
}

export function Packages({
  locale,
  packages,
  onSelectPackage,
}: PackagesProps) {
  const copy = PACKAGES_COPY[locale]
  const handleSelect = (packageName: string) => {
    onSelectPackage(packageName)
    const target = document.getElementById('contatti')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section
      id="pacchetti"
      className="relative border-t border-white/[0.06] bg-[#07070A] px-6 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 flex flex-col items-start justify-between gap-4 border-b border-white/[0.06] pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              {copy.eyebrow}
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {copy.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {copy.desc}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {packages.map((pkg, index) => {
            const isFeatured = Boolean(pkg.featured)
            const editorialNum = String(index + 1).padStart(2, '0')
            const cleanName = pkg.name.replace(/^\d+\.\s*/, '')

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseMove={updateSpotlightCoords}
                onMouseLeave={clearSpotlightCoords}
                className={`spotlight-card relative flex flex-col justify-between rounded-2xl bg-[#111118] p-7 transition-all duration-300 ${
                  isFeatured
                    ? 'border border-[#A855F7]/70 shadow-[0_0_44px_rgba(168,85,247,0.18)] lg:-translate-y-2'
                    : 'border border-white/10 hover:-translate-y-1 hover:border-[#A855F7]/40 hover:shadow-[0_0_28px_rgba(168,85,247,0.1)]'
                }`}
              >
                {isFeatured && (
                  <span className="absolute -top-3.5 right-6 z-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-3.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase shadow-lg">
                    {copy.featuredBadge}
                  </span>
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold tracking-tight text-[#A855F7]/85 tabular-nums">
                      {editorialNum}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                      {isFeatured ? copy.studioPick : copy.format}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold tracking-tight text-white">
                    {cleanName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {pkg.subtitle}
                  </p>

                  <div className="mt-6 border-y border-white/[0.08] py-4">
                    <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-zinc-500 uppercase">
                      {copy.quoteLabel}
                    </span>
                    <div className="mt-1 text-2xl font-bold tracking-tight text-white">
                      {pkg.price}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {pkg.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm leading-snug text-zinc-300"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A855F7]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelect(pkg.name)}
                  className={`relative z-10 mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111118] active:scale-[0.98] ${
                    isFeatured
                      ? 'bg-[#A855F7] text-white shadow-[0_0_24px_rgba(168,85,247,0.35)] hover:bg-[#9333EA]'
                      : 'border border-white/15 bg-white/[0.04] text-white hover:border-[#A855F7] hover:bg-[#A855F7]/15'
                  }`}
                >
                  {copy.cta}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
