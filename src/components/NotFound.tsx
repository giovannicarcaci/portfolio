import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'

interface NotFoundProps {
  onGoHome: () => void
}

export function NotFound({ onGoHome }: NotFoundProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#050505] px-6 py-24 text-[#F2F0EB]">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-w-lg flex-col items-center text-center"
      >
        <span className="border-b border-[#F2F0EB]/20 pb-2 font-mono text-[11px] tracking-[0.22em] text-[#8A8A8A] uppercase">
          Error 404 • Missing Frame
        </span>

        <h1 className="mt-8 text-7xl font-semibold tracking-tighter text-[#F2F0EB] tabular-nums sm:text-8xl">
          404
        </h1>

        <p className="mt-4 text-lg font-medium tracking-tight text-[#F2F0EB] sm:text-xl">
          This scene didn&apos;t make the final cut.
        </p>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#8A8A8A]">
          The page you are looking for does not exist or has been moved. Return
          to the main timeline to view works and packages.
        </p>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            onGoHome()
          }}
          className="mt-9 inline-flex items-center gap-2 rounded-[4px] border border-[#F2F0EB]/25 bg-transparent px-6 py-3 text-xs font-medium tracking-[0.14em] text-[#F2F0EB] uppercase transition-colors hover:border-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#050505] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </a>
      </motion.div>
    </main>
  )
}
