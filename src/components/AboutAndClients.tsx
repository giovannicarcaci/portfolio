import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Code2,
  Cpu,
  Film,
  Layers,
  Sparkles,
} from 'lucide-react'
import type { Collaboration, Locale, SiteContent } from '../data/content'
import { SpotlightCard } from './SpotlightCard'

const ABOUT_COPY: Record<
  Locale,
  {
    sectionHeading: string
    sectionDesc: string
    devBadge: string
    techStack: string
    primary: string
    active: string
    pipelineTitle: string
    pipelineDesc: string
  }
> = {
  it: {
    sectionHeading: 'Occhio creativo, rigore ingegneristico.',
    sectionDesc:
      'Unisco sensibilità cinematografica e metodo da Software Developer per trasformare girato grezzo in montaggi ad alta precisione.',
    devBadge: 'Software Developer (Informatica)',
    techStack: 'Stack Tecnico',
    primary: 'Primary',
    active: 'ACTIVE',
    pipelineTitle: 'Consegne puntuali, zero improvvisazione.',
    pipelineDesc:
      'Versioning ordinato, revisioni rapide e master ottimizzati per ogni piattaforma (9:16, 16:9, 1:1).',
  },
  en: {
    sectionHeading: 'Creative eye, engineering rigor.',
    sectionDesc:
      'I combine cinematic sensibility with a Software Developer mindset to turn raw footage into high-precision edits.',
    devBadge: 'Software Developer (CS)',
    techStack: 'Tech Stack',
    primary: 'Primary',
    active: 'ACTIVE',
    pipelineTitle: 'On-time delivery, zero guesswork.',
    pipelineDesc:
      'Clean versioning, fast revisions, and masters optimized for every platform (9:16, 16:9, 1:1).',
  },
}

function CollaborationBadge({ item }: { item: Collaboration }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#0A0A0F] px-5 py-4 transition hover:border-[#A855F7]/45">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] p-2">
        {!imgError ? (
          <img
            src={item.logoSrc}
            alt={item.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-xs font-bold tracking-tight text-white">
            {item.name}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-base font-bold tracking-tight text-white">
          {item.name}
        </p>
        {item.role && (
          <p className="mt-0.5 text-xs font-medium text-[#A1A1AA]">
            {item.role}
          </p>
        )}
      </div>
    </div>
  )
}

function DaVinciMiniTimeline() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-[#07070A] p-3.5"
    >
      {/* Timeline Ruler */}
      <div className="mb-2.5 flex items-center justify-between border-b border-white/[0.06] pb-1.5 font-mono text-[9px] tracking-wider text-zinc-500">
        <span>00:00</span>
        <span>00:08</span>
        <span>00:16</span>
        <span>00:24</span>
      </div>

      {/* Playhead */}
      <div className="pointer-events-none absolute top-2 bottom-2 left-[58%] z-10 w-[1.5px] bg-[#A855F7] shadow-[0_0_8px_#A855F7]">
        <div className="mx-auto -mt-0.5 h-2 w-2 -translate-x-[3px] rotate-45 bg-[#C084FC]" />
      </div>

      <div className="space-y-2">
        {/* Track V1 */}
        <div className="flex items-center gap-2">
          <span className="w-10 shrink-0 font-mono text-[9px] font-semibold text-zinc-400">
            V1
          </span>
          <div className="grid flex-1 grid-cols-12 gap-1">
            <div className="col-span-4 h-5 rounded border border-[#A855F7]/50 bg-[#7C3AED]/30 px-1.5 py-0.5 font-mono text-[8px] text-[#E9D5FF]">
              HOOK
            </div>
            <div className="col-span-5 h-5 rounded border border-[#A855F7]/40 bg-[#A855F7]/20 px-1.5 py-0.5 font-mono text-[8px] text-zinc-200">
              RAMP_CUT
            </div>
            <div className="col-span-3 h-5 rounded border border-[#7C3AED]/40 bg-[#7C3AED]/25" />
          </div>
        </div>

        {/* Track Color */}
        <div className="flex items-center gap-2">
          <span className="w-10 shrink-0 font-mono text-[9px] font-semibold text-[#C084FC]">
            CLR
          </span>
          <div className="grid flex-1 grid-cols-12 gap-1">
            <div className="col-span-12 flex h-4 items-center justify-between rounded border border-[#C084FC]/30 bg-gradient-to-r from-[#7C3AED]/25 via-[#A855F7]/25 to-[#C084FC]/20 px-2 font-mono text-[8px] text-[#D8B4FE]">
              <span>CST • 10-BIT • HALATION</span>
              <span>NODE 04</span>
            </div>
          </div>
        </div>

        {/* Track A1 */}
        <div className="flex items-center gap-2">
          <span className="w-10 shrink-0 font-mono text-[9px] font-semibold text-zinc-400">
            A1
          </span>
          <div className="grid flex-1 grid-cols-12 gap-1">
            <div className="col-span-3 h-4 rounded border border-emerald-400/30 bg-emerald-500/15 px-1.5 font-mono text-[8px] leading-4 text-emerald-300">
              SFX
            </div>
            <div className="col-span-6 h-4 rounded border border-emerald-400/25 bg-emerald-500/10 px-1.5 font-mono text-[8px] leading-4 text-emerald-200/80">
              ENGINE + SUB
            </div>
            <div className="col-span-3 h-4 rounded border border-emerald-400/30 bg-emerald-500/15" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function AboutAndClients({
  locale,
  about,
  collaborations,
}: {
  locale: Locale
  about: SiteContent['about']
  collaborations: SiteContent['collaborations']
}) {
  const copy = ABOUT_COPY[locale]
  const visibleCollaborations = collaborations.items.filter(
    (item) => item.visible,
  )

  return (
    <section
      id="chi-sono"
      className="border-t border-white/[0.06] bg-[#07070A] px-6 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              <Cpu className="h-3.5 w-3.5" />
              02 / {about.title}
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {copy.sectionHeading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {copy.sectionDesc}
          </p>
        </motion.div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Narrative Dual Profile (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111118] p-7 sm:p-8">
              <div className="relative z-10">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/35 bg-[#7C3AED]/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#D8B4FE]">
                    <Film className="h-3 w-3" />
                    Video Editor
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] font-semibold text-zinc-200">
                    <Code2 className="h-3 w-3 text-[#A855F7]" />
                    {copy.devBadge}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {about.headline}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                  {about.bio}
                </p>
              </div>

              <div className="relative z-10 mt-8 grid grid-cols-1 gap-2.5 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
                {about.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-[#0A0A0F]/90 p-3 text-xs leading-snug text-zinc-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A855F7]" />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Card 2: Technical Stack + DaVinci Mini-Timeline (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111118] p-7">
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                    <Layers className="h-4 w-4 text-[#A855F7]" />
                    {copy.techStack}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">
                    NLE SUITE
                  </span>
                </div>

                <div className="mt-4">
                  <DaVinciMiniTimeline />
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  {about.software.map((sw) => (
                    <div
                      key={sw.name}
                      className={`rounded-xl border p-3.5 transition ${
                        sw.primary
                          ? 'border-[#7C3AED]/45 bg-[#7C3AED]/10'
                          : 'border-white/10 bg-[#0A0A0F]/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-white">
                          <Film className="h-4 w-4 text-[#A855F7]" />
                          {sw.name}
                        </span>
                        {sw.primary && (
                          <span className="rounded-full bg-[#7C3AED]/30 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#E9D5FF] uppercase">
                            {copy.primary}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#A1A1AA]">{sw.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Card 3: Collaborations (8 cols) */}
          {visibleCollaborations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8"
            >
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111118] p-7">
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">
                      {collaborations.sectionTitle}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {String(visibleCollaborations.length).padStart(2, '0')}{' '}
                      {copy.active}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {visibleCollaborations.map((item) => (
                      <CollaborationBadge key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {/* Card 4: Studio Discipline Tile (4 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={
              visibleCollaborations.length > 0 ? 'lg:col-span-4' : 'lg:col-span-12'
            }
          >
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111118] p-7">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#A855F7] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Pipeline
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">
                  {copy.pipelineTitle}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {copy.pipelineDesc}
                </p>
              </div>
              <div className="relative z-10 mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 font-mono text-[11px] text-zinc-300">
                <span>4K / 1080P MASTER</span>
                <span className="text-[#C084FC]">FRAME-ACCURATE</span>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
