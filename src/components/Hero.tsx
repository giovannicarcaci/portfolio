import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden bg-[#07070A] px-6 py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.28)_0%,rgba(168,85,247,0.12)_40%,transparent_70%)] blur-3xl sm:h-[560px] sm:w-[560px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/30 bg-[#111118]/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          POST-PRODUCTION • COLOR GRADING • VFX
        </span>

        <h1 className="mt-7 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
          Montaggio che{' '}
          <span className="bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent">
            cattura l&apos;attenzione
          </span>
          .
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          Visione creativa e precisione tecnica in{' '}
          <span className="font-medium text-[#F5F5F7]">DaVinci Resolve Studio</span> per trasformare
          ogni frame in ritmo, retention e impatto visivo.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#portfolio"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(124,58,237,0.35)] transition hover:bg-[#A855F7]"
          >
            Guarda i Lavori
            <ArrowRight className="h-4 w-4" />
          </a>

          <a
            href="#pacchetti"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#111118]/80 px-6 py-3.5 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#A855F7]/60 hover:text-white"
          >
            Scopri i Pacchetti
          </a>
        </div>
      </motion.div>
    </section>
  )
}
