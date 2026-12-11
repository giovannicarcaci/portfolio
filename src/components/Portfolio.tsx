import { AnimatePresence, motion } from 'framer-motion'
import { Film, Play, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { content, type ReelItem } from '../data/content'

function ReelCard({
  reel,
  index,
  onSelect,
}: {
  reel: ReelItem
  index: number
  onSelect: (reel: ReelItem) => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [hasError, setHasError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseEnter = () => {
    setIsHovered(true)
    if (videoRef.current && !hasError) {
      videoRef.current.play().catch(() => {
        // Ignore autoplay restrictions on hover
      })
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    if (videoRef.current && !hasError) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(reel)}
      className="group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#111118] transition-all duration-300 hover:border-[#A855F7] hover:shadow-[0_0_30px_rgba(168,85,247,0.28)]"
    >
      {!hasError ? (
        <video
          ref={videoRef}
          src={reel.videoSrc}
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#161024] via-[#111118] to-[#0A0A0F] p-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 text-[#A855F7] shadow-[0_0_24px_rgba(168,85,247,0.25)] transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-1 h-7 w-7 fill-current" />
          </div>
          <span className="text-xs font-medium tracking-widest text-[#A855F7]/80 uppercase">
            Anteprima Reel
          </span>
        </div>
      )}

      {/* Subtle gradient overlay for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

      {/* Top badge */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
          {reel.category}
        </span>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition-all duration-300 ${
            isHovered ? 'border-[#A855F7] bg-[#A855F7] text-white' : ''
          }`}
        >
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </span>
      </div>

      {/* Bottom info */}
      <div className="absolute inset-x-0 bottom-0 p-5">
        <h3 className="text-lg font-bold tracking-tight text-white">
          {reel.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-300">
          {reel.description}
        </p>
      </div>
    </motion.article>
  )
}

export function Portfolio() {
  const [selectedReel, setSelectedReel] = useState<ReelItem | null>(null)
  const [modalVideoError, setModalVideoError] = useState(false)

  useEffect(() => {
    setModalVideoError(false)
  }, [selectedReel])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedReel(null)
      }
    }
    if (selectedReel) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedReel])

  return (
    <section id="portfolio" className="relative bg-[#07070A] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              <Film className="h-3.5 w-3.5" />
              Selected Works
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Reels &amp; Short-Form
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Passa il mouse per l&apos;anteprima rapida o clicca su un progetto
            per aprire il player cinematografico con audio completo.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {content.reels.map((reel, index) => (
            <ReelCard
              key={reel.id}
              reel={reel}
              index={index}
              onSelect={setSelectedReel}
            />
          ))}
        </div>
      </div>

      {/* Cinematic Fullscreen Modal */}
      <AnimatePresence>
        {selectedReel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReel(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-white/15 bg-[#111118] shadow-[0_0_60px_rgba(168,85,247,0.2)] md:grid-cols-[minmax(0,340px)_1fr]"
            >
              <button
                type="button"
                onClick={() => setSelectedReel(null)}
                aria-label="Chiudi modale"
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-300 transition hover:border-[#A855F7] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Video Player */}
              <div className="flex aspect-[9/16] max-h-[75vh] w-full items-center justify-center bg-black md:max-h-[600px]">
                {!modalVideoError ? (
                  <video
                    src={selectedReel.videoSrc}
                    controls
                    autoPlay
                    playsInline
                    onError={() => setModalVideoError(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#161024] via-[#111118] to-[#0A0A0F] p-6 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 text-[#A855F7]">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </div>
                    <p className="text-sm font-medium text-white">
                      Video non ancora caricato
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {selectedReel.videoSrc}
                    </p>
                  </div>
                )}
              </div>

              {/* Project Details */}
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="inline-block rounded-full border border-[#A855F7]/35 bg-[#A855F7]/10 px-3 py-1 text-xs font-semibold text-[#C084FC]">
                    {selectedReel.category}
                  </span>
                  <h3 className="mt-4 text-2xl font-bold text-white">
                    {selectedReel.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {selectedReel.description}
                  </p>

                  <div className="mt-6">
                    <h4 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                      Software utilizzati
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedReel.software.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5 text-xs text-zinc-500">
                  Premi ESC o clicca fuori per chiudere
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
