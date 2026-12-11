import { useState } from 'react'
import { motion } from 'framer-motion'
import { Code2, Film, Layers } from 'lucide-react'
import { content, type Collaboration } from '../data/content'

function CollaborationBadge({ item }: { item: Collaboration }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#111118] px-5 py-4 transition hover:border-[#7C3AED]/40">
      {!imgError ? (
        <img
          src={item.logoSrc}
          alt={item.name}
          onError={() => setImgError(true)}
          className="h-9 w-auto max-w-[120px] object-contain"
        />
      ) : (
        <span className="text-base font-bold tracking-tight text-white">{item.name}</span>
      )}

      {item.role && (
        <div className="border-l border-white/10 pl-4">
          <p className="text-xs font-medium text-[#A1A1AA]">{item.role}</p>
        </div>
      )}
    </div>
  )
}

export function AboutAndClients() {
  const { about, collaborations } = content
  const visibleCollaborations = collaborations.items.filter((item) => item.visible)

  return (
    <section id="chi-sono" className="border-t border-white/5 bg-[#07070A] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="grid gap-12 lg:grid-cols-12 lg:items-start"
        >
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              {about.title}
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {about.headline}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              {about.bio}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {about.highlights.map((highlight) => (
                <span
                  key={highlight}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111118] px-3.5 py-1.5 text-xs font-medium text-[#F5F5F7]"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#A855F7]" />
                  {highlight}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111118] p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">
              <Layers className="h-4 w-4 text-[#A855F7]" />
              Software Principali
            </div>

            <div className="mt-5 flex flex-col gap-3.5">
              {about.software.map((sw) => (
                <div
                  key={sw.name}
                  className={`rounded-xl border p-4 ${
                    sw.primary
                      ? 'border-[#7C3AED]/40 bg-[#7C3AED]/10'
                      : 'border-white/10 bg-[#07070A]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Film className="h-4 w-4 text-[#A855F7]" />
                      {sw.name}
                    </span>
                    {sw.primary && (
                      <span className="rounded-full bg-[#7C3AED]/25 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#C084FC] uppercase">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#A1A1AA]">{sw.role}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {visibleCollaborations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
            className="mt-16 border-t border-white/5 pt-12"
          >
            <p className="text-xs font-semibold tracking-[0.2em] text-[#A1A1AA] uppercase">
              {collaborations.sectionTitle}
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              {visibleCollaborations.map((item) => (
                <CollaborationBadge key={item.id} item={item} />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
