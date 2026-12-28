import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Play } from 'lucide-react'
import { useState } from 'react'
import type { SiteContent } from '../data/content'
import { AboutSection } from './AboutSection'
import { ContactRow } from './ContactRow'
import { buildWhatsappHref } from '../lib/whatsapp'

interface MobileExperienceProps {
  content: SiteContent
  selectedPackage: string | null
  onTogglePackage: (name: string) => void
  onOpenReel: (index: number) => void
  onOpenLandscape: (index: number) => void
}

function splitPackageName(name: string, index: number) {
  const match = name.match(/^(\d{2})\.\s*(.+)$/)
  if (match) return { num: match[1], label: match[2] }
  return { num: String(index + 1).padStart(2, '0'), label: name }
}

export function MobileExperience({
  content,
  selectedPackage,
  onTogglePackage,
  onOpenReel,
  onOpenLandscape,
}: MobileExperienceProps) {
  const [errorIds, setErrorIds] = useState<Record<string, boolean>>({})
  const visibleCollabs = content.collaborations.items.filter(
    (item) => item.visible,
  )

  return (
    <div className="bg-[var(--bg-cinema)] text-[var(--ink-primary)]">
      {/* Opening + 3 Reels */}
      <section id="reels" className="px-5 pt-22 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-[clamp(2rem,9vw,3rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            {content.scrollytelling.leftTitle}
          </h1>
          <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
            {content.scrollytelling.leftSubtitle}
          </p>
          <p className="mt-4 max-w-[34ch] text-base leading-snug text-[var(--ink-primary)]/88">
            {content.scrollytelling.rightCopy}
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {content.reels.slice(0, 3).map((reel, index) => {
            const hasError = Boolean(errorIds[reel.id])
            return (
              <motion.button
                key={reel.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onOpenReel(index)}
                aria-label={`Watch ${reel.title} with sound`}
                className="group relative aspect-[9/16] w-full overflow-hidden rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-panel)] text-left shadow-[var(--media-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                {!hasError ? (
                  <video
                    src={`${reel.videoSrc}#t=1.2`}
                    poster={reel.poster || undefined}
                    muted
                    playsInline
                    preload="auto"
                    onLoadedData={(e) => {
                      if (e.currentTarget.currentTime < 1.1) {
                        e.currentTarget.currentTime = 1.2
                      }
                    }}
                    onError={() =>
                      setErrorIds((prev) => ({ ...prev, [reel.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--surface-panel)]">
                    <Play className="h-6 w-6 text-[var(--ink-secondary)]" />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F2F0EB]/40 bg-black/65 text-[#F2F0EB] backdrop-blur-sm">
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>

        <ContactRow
          contact={content.contact}
          selectedPackage={selectedPackage}
          className="mt-10"
        />
      </section>

      {/* 16:9 Showcase */}
      <section
        id="landscape"
        className="border-t border-[var(--hairline)] px-5 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            {content.landscapeShowcase.centerTitle}
          </h2>
          <p className="mt-1.5 font-mono text-[11px] tracking-[0.22em] text-[var(--ink-secondary)] uppercase">
            {content.landscapeShowcase.centerSubtitle}
          </p>
        </motion.div>

        <div className="space-y-5">
          {content.landscapeShowcase.videos.slice(0, 2).map((item, index) => {
            const hasVideo = Boolean(item.videoSrc) && !errorIds[item.id]
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onOpenLandscape(index)}
                className="relative block aspect-video w-full overflow-hidden rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-panel)] text-left shadow-[var(--media-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                {hasVideo ? (
                  <video
                    src={`${item.videoSrc}#t=0.1`}
                    poster={item.poster || undefined}
                    muted
                    playsInline
                    preload="metadata"
                    onError={() =>
                      setErrorIds((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-4">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--ink-secondary)] uppercase">
                      16:9 • SLOT {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center justify-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline-strong)] text-[var(--ink-secondary)]">
                        <Play className="ml-0.5 h-4 w-4" />
                      </span>
                    </div>
                    <div className="border-t border-[var(--hairline)] pt-2.5">
                      <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {item.title}
                      </p>
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--ink-secondary)] uppercase">
                        {item.category}
                      </p>
                    </div>
                  </div>
                )}
              </motion.button>
            )
          })}
        </div>
      </section>

      {/* About Me */}
      <AboutSection about={content.about} />

      {/* Collaborations */}
      <section id="clients" className="border-t border-[var(--hairline)] px-5 py-16">
        <span className="font-mono text-[11px] tracking-[0.24em] text-[var(--ink-secondary)] uppercase">
          {content.collaborations.sectionTitle}
        </span>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
          {visibleCollabs.map((collab) => (
            <motion.div
              key={collab.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex h-20 items-center justify-center">
                <img
                  src={collab.logoSrc}
                  alt={collab.name}
                  loading="lazy"
                  className={`max-h-16 w-auto max-w-[200px] object-contain opacity-80 grayscale ${
                    collab.logoSrc.includes('andreabonetti')
                      ? 'logo-auto-invert'
                      : ''
                  }`}
                />
              </div>
              <p className="mt-4 text-base font-medium text-[var(--ink-primary)]">
                {collab.name}
              </p>
              {collab.role && (
                <p className="mt-1 max-w-[28ch] text-xs text-[var(--ink-secondary)]">
                  {collab.role}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section
        id="packages"
        className="border-t border-[var(--hairline)] px-5 pt-16 pb-12"
      >
        <div className="mb-8 flex items-end justify-between border-b border-[var(--hairline)] pb-4">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            Packages
          </h2>
          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--ink-secondary)] uppercase">
            Custom Quotes
          </span>
        </div>

        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {content.packages.map((pkg, index) => {
            const { num, label } = splitPackageName(pkg.name, index)
            const isSelected = selectedPackage === pkg.name
            const whatsappHref = buildWhatsappHref(content.contact.whatsappUrl, label)

            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className={`py-7 ${isSelected ? 'bg-[var(--surface-panel)] px-3 -mx-3' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--ink-secondary)] tabular-nums">
                    {num}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--ink-secondary)] uppercase">
                    {pkg.price}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-medium tracking-tight text-[var(--ink-primary)]">
                  {label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {pkg.subtitle}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[var(--hairline)] pt-4">
                  {pkg.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--ink-primary)]/82"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--ink-muted)]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[4px] border border-[var(--wa-border)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--wa-fill)] hover:bg-[var(--wa-fill)] hover:text-[var(--wa-hover-ink)]"
                  >
                    <span>Inquire on WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onTogglePackage(pkg.name)}
                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-[4px] border px-3.5 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors ${
                      isSelected
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-cinema)]'
                        : 'border-[var(--hairline-strong)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                    <span>{isSelected ? 'Selected' : 'Select'}</span>
                  </button>
                </div>
              </motion.article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
