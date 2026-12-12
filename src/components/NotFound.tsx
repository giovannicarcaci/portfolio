import { motion } from 'framer-motion'
import { ArrowLeft, Film } from 'lucide-react'
import type { Locale } from '../data/content'

interface NotFoundProps {
  locale: Locale
  onGoHome: () => void
}

const NOT_FOUND_COPY: Record<
  Locale,
  {
    badge: string
    title: string
    desc: string
    cta: string
  }
> = {
  it: {
    badge: 'Errore 404 • Frame Mancante',
    title: 'Questa scena non è nel montaggio finale.',
    desc: 'La pagina che stai cercando non esiste o è stata spostata. Torna alla timeline principale per vedere i lavori e i pacchetti.',
    cta: 'Torna alla Home',
  },
  en: {
    badge: 'Error 404 • Missing Frame',
    title: "This scene didn't make the final cut.",
    desc: 'The page you are looking for does not exist or has been moved. Return to the main timeline to view works and packages.',
    cta: 'Back to Home',
  },
}

export function NotFound({ locale, onGoHome }: NotFoundProps) {
  const copy = NOT_FOUND_COPY[locale]

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07070A] px-6 py-24 text-[#F5F5F7]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.24)_0%,rgba(168,85,247,0.1)_42%,transparent_72%)] blur-3xl sm:h-[500px] sm:w-[500px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 mx-auto flex max-w-lg flex-col items-center text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/35 bg-[#111118]/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
          <Film className="h-3.5 w-3.5" />
          {copy.badge}
        </span>

        <h1 className="mt-7 bg-gradient-to-b from-white via-[#F5F5F7] to-[#A855F7] bg-clip-text text-7xl font-extrabold tracking-tighter text-transparent sm:text-8xl">
          404
        </h1>

        <p className="mt-4 text-lg font-semibold text-white sm:text-xl">
          {copy.title}
        </p>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
          {copy.desc}
        </p>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            onGoHome()
          }}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.35)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.cta}
        </a>
      </motion.div>
    </main>
  )
}
