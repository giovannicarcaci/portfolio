import { motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { content } from '../data/content'

interface PackagesProps {
  onSelectPackage: (packageName: string) => void
}

export function Packages({ onSelectPackage }: PackagesProps) {
  const handleSelect = (packageName: string) => {
    onSelectPackage(packageName)
    const target = document.getElementById('contatti')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section id="pacchetti" className="relative bg-[#07070A] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Servizi &amp; Collaborazioni
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Pacchetti su misura
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
            Scegli la soluzione più adatta al tuo canale o al tuo brand. Ogni
            progetto viene rifinito con attenzione a ritmo, audio e color.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {content.packages.map((pkg, index) => {
            const isFeatured = Boolean(pkg.featured)
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative flex flex-col justify-between rounded-2xl bg-[#111118] p-7 transition-all duration-300 ${
                  isFeatured
                    ? 'border-2 border-[#A855F7] shadow-[0_0_40px_rgba(168,85,247,0.22)] lg:-translate-y-2'
                    : 'border border-white/10 hover:border-[#A855F7]/50'
                }`}
              >
                {isFeatured && (
                  <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-3.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-lg">
                    Più richiesto
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-bold text-white">{pkg.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {pkg.subtitle}
                  </p>

                  <div className="mt-5 border-b border-white/10 pb-5">
                    <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
                      Preventivo
                    </span>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {pkg.price}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {pkg.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-zinc-300"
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
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 ${
                    isFeatured
                      ? 'bg-[#A855F7] text-white shadow-[0_0_24px_rgba(168,85,247,0.35)] hover:bg-[#9333EA]'
                      : 'border border-white/15 bg-white/5 text-white hover:border-[#A855F7] hover:bg-[#A855F7]/15'
                  }`}
                >
                  Richiedi questo pacchetto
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
