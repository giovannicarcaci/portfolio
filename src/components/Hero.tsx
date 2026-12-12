import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Film } from 'lucide-react'
import type { Locale } from '../data/content'

interface HeroProps {
  locale: Locale
}

const HERO_COPY: Record<
  Locale,
  {
    titleLead: string
    titleHighlight: string
    descBefore: string
    descAfter: string
    primaryCta: string
    secondaryCta: string
    pillars: { tag: string; label: string }[]
  }
> = {
  it: {
    titleLead: 'Taglio cinematografico,',
    titleHighlight: 'ritmo chirurgico',
    descBefore: 'Post-produzione e storytelling ad alta retention in',
    descAfter:
      ': hook calibrati al frame, sound design stratificato e color grading su misura per creator e brand.',
    primaryCta: 'Guarda i Lavori',
    secondaryCta: 'Scopri i Pacchetti',
    pillars: [
      { tag: '01 / Pacing', label: 'Hook in 3 secondi' },
      { tag: '02 / Grade', label: 'Color 10-bit Resolve' },
      { tag: '03 / Audio', label: 'Sound Design SFX' },
    ],
  },
  en: {
    titleLead: 'Cinematic cut,',
    titleHighlight: 'surgical pacing',
    descBefore: 'High-retention post-production and storytelling in',
    descAfter:
      ': frame-accurate hooks, layered sound design, and tailored color grading for creators and brands.',
    primaryCta: 'Watch My Work',
    secondaryCta: 'Explore Packages',
    pillars: [
      { tag: '01 / Pacing', label: '3-Second Hook' },
      { tag: '02 / Grade', label: '10-bit Resolve Color' },
      { tag: '03 / Audio', label: 'SFX Sound Design' },
    ],
  },
}

const INITIAL_FRAMES = 14 * 24 + 11 // 00:00:14:11

function formatTimecode(totalFrames: number) {
  const frames = totalFrames % 24
  const totalSeconds = Math.floor(totalFrames / 24)
  const seconds = totalSeconds % 60
  const minutes = Math.floor(totalSeconds / 60) % 60
  const hours = Math.floor(totalSeconds / 3600)

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`
}

function LiveTimecode() {
  const [frames, setFrames] = useState(INITIAL_FRAMES)

  useEffect(() => {
    const id = window.setInterval(() => {
      setFrames((prev) => prev + 1)
    }, 1000 / 24)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-zinc-200 tabular-nums">
      {formatTimecode(frames)}
    </span>
  )
}

export function Hero({ locale }: HeroProps) {
  const [videoError, setVideoError] = useState(false)
  const copy = HERO_COPY[locale]

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-[#07070A] px-6 py-16 sm:py-24 lg:py-28">
      {/* Subtle studio key-light gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#A855F7]/30 bg-[#111118]/90 px-3.5 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A855F7] shadow-[0_0_8px_#A855F7]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D8B4FE] uppercase">
              4K 30/60 FPS • DAVINCI RESOLVE STUDIO • COLOR &amp; VFX
            </span>
          </div>

          <h1 className="mt-7 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-white sm:text-6xl xl:text-[4.25rem]">
            {copy.titleLead}{' '}
            <span className="bg-gradient-to-r from-[#C084FC] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent">
              {copy.titleHighlight}
            </span>
            .
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
            {copy.descBefore}{' '}
            <span className="font-semibold text-[#F5F5F7]">
              DaVinci Resolve Studio
            </span>
            {copy.descAfter}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#portfolio"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(124,58,237,0.35)] transition hover:bg-[#A855F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.98]"
            >
              {copy.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="#pacchetti"
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#111118]/90 px-6 py-3.5 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#A855F7]/60 hover:bg-[#161621] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.98]"
            >
              {copy.secondaryCta}
            </a>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/[0.07] pt-6">
            {copy.pillars.map((pillar) => (
              <div key={pillar.tag}>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#A855F7] uppercase">
                  {pillar.tag}
                </div>
                <p className="mt-1 text-xs font-medium text-zinc-300">
                  {pillar.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Post-Production Monitor Column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center lg:col-span-5 lg:justify-end"
        >
          {/* Ambient violet glow behind monitor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.28)_0%,rgba(124,58,237,0.1)_48%,transparent_72%)] blur-3xl"
          />

          <div className="relative w-full max-w-[330px] rounded-[26px] border border-white/12 bg-[#0D0D13] p-2.5 shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_50px_rgba(168,85,247,0.16)]">
            {/* Monitor Top Bezel Bar */}
            <div className="mb-2 flex items-center justify-between px-2 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]" />
                <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                  MON-A • 9:16
                </span>
              </div>
              <LiveTimecode />
            </div>

            {/* Viewport Container */}
            <div className="group relative aspect-[9/16] overflow-hidden rounded-[18px] border border-white/10 bg-black">
              {!videoError ? (
                <video
                  src="/videos/reel-1.mp4#t=0.1"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onError={() => setVideoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#181028] via-[#0F0F16] to-[#07070A] p-6 text-center">
                  <Film className="mb-2 h-7 w-7 text-[#A855F7]" />
                  <span className="font-mono text-xs text-zinc-400">
                    PREVIEW MONITOR
                  </span>
                </div>
              )}

              {/* Subtle Cinema Vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35" />

              {/* Technical Viewfinder Corner Reticles */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3"
              >
                <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t border-l border-white/45" />
                <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t border-r border-white/45" />
                <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-white/45" />
                <span className="absolute right-0 bottom-0 h-3.5 w-3.5 border-r border-b border-white/45" />
              </div>

              {/* Bottom Monitor Overlay */}
              <div className="absolute inset-x-3.5 bottom-3.5 flex flex-col gap-2.5">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md border border-[#A855F7]/40 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-[#E9D5FF] backdrop-blur-md">
                    DaVinci Resolve Studio
                  </span>
                  <span className="rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-300 backdrop-blur-md">
                    Color &amp; SFX
                  </span>
                </div>

                <a
                  href="#portfolio"
                  className="flex items-center justify-between rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-[#A855F7]/70 hover:bg-black/90"
                >
                  <span className="truncate">Toyota GT86 — Fast Cinematic</span>
                  <ArrowUpRight className="ml-2 h-3.5 w-3.5 shrink-0 text-[#A855F7]" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
