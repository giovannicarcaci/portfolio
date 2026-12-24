import { motion } from 'framer-motion'
import type { SiteContent } from '../data/content'

interface AboutSectionProps {
  about: SiteContent['about']
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const

export function AboutSection({ about }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-label="About Giovanni Carcaci"
      className="relative w-full border-t border-[#F2F0EB]/10 bg-[#050505] px-5 py-24 sm:px-8 lg:px-16 lg:py-36 xl:px-24"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="block font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase"
        >
          {about.title}
        </motion.span>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.9, delay: 0.08, ease: EASE_CINEMA }}
          >
            <h2 className="max-w-[19ch] text-[clamp(1.85rem,3.4vw,3.35rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
              {about.headline}
            </h2>
            <p className="mt-7 max-w-[54ch] text-sm leading-[1.8] text-[#8A8A8A] sm:text-base">
              {about.bio}
            </p>
          </motion.div>

          <div className="flex flex-col justify-between gap-10 lg:border-l lg:border-[#F2F0EB]/12 lg:pl-12">
            <motion.ul
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.16, ease: EASE_CINEMA }}
              className="space-y-4"
            >
              {about.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#F2F0EB]/88"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-px w-4 shrink-0 bg-[#F2F0EB]/40"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, delay: 0.24, ease: EASE_CINEMA }}
              className="divide-y divide-[#F2F0EB]/12 border-t border-b border-[#F2F0EB]/12"
            >
              {about.software.map((sw) => (
                <div
                  key={sw.name}
                  className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-medium tracking-tight text-[#F2F0EB]">
                      {sw.name}
                    </span>
                    {sw.primary && (
                      <span className="font-mono text-[9px] tracking-[0.18em] text-[#8A8A8A] uppercase">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8A8A8A] sm:text-right">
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
