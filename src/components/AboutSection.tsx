import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import type { SiteContent } from '../data/content'
import { CINEMA_EASE } from '../lib/motion'

interface AboutSectionProps {
  about: SiteContent['about']
  scrollLinked?: boolean
}

function AboutDesktopStage({ about }: { about: SiteContent['about'] }) {
  const wrapperRef = useRef<HTMLElement | null>(null)

  // Arrival: columns glide in so #about is centered & crisp at offsetTop
  const { scrollYProgress: arriveProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'start start'],
  })
  const leftX = useTransform(arriveProgress, [0, 1], [-64, 0])
  const leftOpacity = useTransform(arriveProgress, [0, 1], [0, 1])
  const rightX = useTransform(arriveProgress, [0, 1], [64, 0])
  const rightOpacity = useTransform(arriveProgress, [0, 1], [0, 1])

  // Soft exit while the next section enters
  const { scrollYProgress: exitProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end start'],
  })
  const exitY = useTransform(exitProgress, [0, 1], [0, -24])
  const exitOpacity = useTransform(exitProgress, [0, 1], [1, 0.5])

  return (
    <section
      id="about"
      ref={wrapperRef}
      aria-label="About Giovanni Carcaci"
      className="relative flex h-screen w-full items-center justify-center overflow-x-clip bg-[var(--bg-cinema)] px-12 xl:px-24"
    >
      <motion.div
        style={{ y: exitY, opacity: exitOpacity }}
        className="mx-auto grid w-full max-w-[1280px] grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] items-center gap-16 will-change-transform xl:gap-24"
      >
        <motion.div
          style={{ x: leftX, opacity: leftOpacity }}
          className="will-change-transform"
        >
          <span className="block font-mono text-[11px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase">
            {about.title}
          </span>
          <h2 className="mt-7 max-w-[17ch] text-[clamp(2.1rem,3.6vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            {about.headline}
          </h2>
        </motion.div>

        <motion.div
          style={{ x: rightX, opacity: rightOpacity }}
          className="flex flex-col justify-between gap-9 border-l border-[var(--hairline)] pl-12 will-change-transform"
        >
          <p className="max-w-[50ch] text-sm leading-[1.8] text-[var(--ink-secondary)] xl:text-[15px]">
            {about.bio}
          </p>

          <ul className="space-y-3.5">
            {about.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-primary)]/88"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-px w-4 shrink-0 bg-[var(--ink-primary)]/40"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
            {about.software.map((sw) => (
              <div
                key={sw.name}
                className="flex items-baseline justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-medium tracking-tight text-[var(--ink-primary)]">
                    {sw.name}
                  </span>
                  {sw.primary && (
                    <span className="font-mono text-[9px] tracking-[0.18em] text-[var(--ink-secondary)] uppercase">
                      Primary
                    </span>
                  )}
                </div>
                <p className="text-right text-xs text-[var(--ink-secondary)]">{sw.role}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

export function AboutSection({ about, scrollLinked = false }: AboutSectionProps) {
  if (scrollLinked) {
    return <AboutDesktopStage about={about} />
  }

  return (
    <section
      id="about"
      aria-label="About Giovanni Carcaci"
      className="relative w-full bg-[var(--bg-cinema)] px-5 py-24 sm:px-8 lg:px-16 lg:py-36 xl:px-24"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.span
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.9, ease: CINEMA_EASE }}
          className="block font-mono text-[11px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase"
        >
          {about.title}
        </motion.span>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-20">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.08, ease: CINEMA_EASE }}
              className="max-w-[19ch] text-[clamp(1.85rem,3.4vw,3.35rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              {about.headline}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.16, ease: CINEMA_EASE }}
              className="mt-7 max-w-[54ch] text-sm leading-[1.8] text-[var(--ink-secondary)] sm:text-base"
            >
              {about.bio}
            </motion.p>
          </div>

          <div className="flex flex-col justify-between gap-10 lg:border-l lg:border-[var(--hairline)] lg:pl-12">
            <motion.ul
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.24, ease: CINEMA_EASE }}
              className="space-y-4"
            >
              {about.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-primary)]/88"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-px w-4 shrink-0 bg-[var(--ink-primary)]/40"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.32, ease: CINEMA_EASE }}
              className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]"
            >
              {about.software.map((sw) => (
                <div
                  key={sw.name}
                  className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-medium tracking-tight text-[var(--ink-primary)]">
                      {sw.name}
                    </span>
                    {sw.primary && (
                      <span className="font-mono text-[9px] tracking-[0.18em] text-[var(--ink-secondary)] uppercase">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] sm:text-right">
                    {sw.role}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
