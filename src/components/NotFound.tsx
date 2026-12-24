import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'

interface NotFoundProps {
  onGoHome: () => void
}

export function NotFound({ onGoHome }: NotFoundProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[var(--bg-cinema)] px-6 py-24 text-[var(--ink-primary)]">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-w-lg flex-col items-center text-center"
      >
        <span className="border-b border-[var(--hairline-strong)] pb-2 font-mono text-[11px] tracking-[0.22em] text-[var(--ink-secondary)] uppercase">
          Error 404 • Missing Frame
        </span>

        <h1 className="mt-8 text-7xl font-semibold tracking-tighter text-[var(--ink-primary)] tabular-nums sm:text-8xl">
          404
        </h1>

        <p className="mt-4 text-lg font-medium tracking-tight text-[var(--ink-primary)] sm:text-xl">
          This scene didn&apos;t make the final cut.
        </p>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
          The page you are looking for does not exist or has been moved. Return
          to the main timeline to view works and packages.
        </p>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            onGoHome()
          }}
          className="mt-9 inline-flex items-center gap-2 rounded-[4px] border border-[var(--hairline-strong)] bg-transparent px-6 py-3 text-xs font-medium tracking-[0.14em] text-[var(--ink-primary)] uppercase transition-colors hover:border-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-cinema)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </a>
      </motion.div>
    </main>
  )
}
