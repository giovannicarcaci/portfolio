import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Play,
  Volume2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale, ReelItem } from '../data/content'
import { clearSpotlightCoords, updateSpotlightCoords } from './SpotlightCard'

const PORTFOLIO_COPY: Record<
  Locale,
  {
    openPrefix: string
    previewLabel: string
    watchWithAudio: string
    sectionDesc: string
    closeModal: string
    videoNotLoaded: string
    softwareUsed: string
    prevAria: string
    prevLabel: string
    nextAria: string
    nextLabel: string
    modalHint: string
  }
> = {
  it: {
    openPrefix: 'Apri',
    previewLabel: 'Anteprima Reel',
    watchWithAudio: 'Guarda con audio',
    sectionDesc:
      "Passa il mouse per l'anteprima rapida o clicca su un progetto per aprire il player cinematografico con audio completo.",
    closeModal: 'Chiudi modale',
    videoNotLoaded: 'Video non ancora caricato',
    softwareUsed: 'Software utilizzati',
    prevAria: 'Reel precedente',
    prevLabel: 'Precedente',
    nextAria: 'Reel successivo',
    nextLabel: 'Successivo',
    modalHint:
      'Premi ESC o clicca fuori per chiudere • Frecce ← → per navigare',
  },
  en: {
    openPrefix: 'Open',
    previewLabel: 'Reel Preview',
    watchWithAudio: 'Watch with audio',
    sectionDesc:
      'Hover for a quick preview or click a project to open the cinematic player with full audio.',
    closeModal: 'Close modal',
    videoNotLoaded: 'Video not uploaded yet',
    softwareUsed: 'Software used',
    prevAria: 'Previous reel',
    prevLabel: 'Previous',
    nextAria: 'Next reel',
    nextLabel: 'Next',
    modalHint:
      'Press ESC or click outside to close • Use ← → arrows to navigate',
  },
}

function ReelCard({
  reel,
  index,
  copy,
  preloadMetadata,
  registerVideo,
  onPreviewStart,
  onSelect,
}: {
  reel: ReelItem
  index: number
  copy: (typeof PORTFOLIO_COPY)[Locale]
  preloadMetadata: boolean
  registerVideo: (id: string, el: HTMLVideoElement | null) => void
  onPreviewStart: (id: string) => void
  onSelect: () => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [hasError, setHasError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [posterSrc, setPosterSrc] = useState<string | undefined>(undefined)

  useEffect(() => {
    registerVideo(reel.id, videoRef.current)
    return () => registerVideo(reel.id, null)
  }, [reel.id, registerVideo])

  useEffect(() => {
    if (!preloadMetadata || !reel.poster) return
    let active = true
    const img = new Image()
    img.onload = () => {
      if (active) setPosterSrc(reel.poster)
    }
    img.onerror = () => {
      if (active) setPosterSrc(undefined)
    }
    img.src = reel.poster
    return () => {
      active = false
    }
  }, [preloadMetadata, reel.poster])

  const handleMouseEnter = () => {
    setIsHovered(true)
    onPreviewStart(reel.id)
    if (videoRef.current && !hasError) {
      videoRef.current.play().catch(() => {
        // Ignore autoplay restrictions on hover
      })
    }
  }

  const handleMouseLeave = (event: React.MouseEvent<HTMLElement>) => {
    clearSpotlightCoords(event)
    setIsHovered(false)
    if (videoRef.current && !hasError) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0.1
    }
  }

  const handleLoadedData = () => {
    if (!posterSrc && videoRef.current && videoRef.current.currentTime < 0.08) {
      videoRef.current.currentTime = 0.1
    }
  }

  const resolvedSrc = posterSrc ? reel.videoSrc : `${reel.videoSrc}#t=0.1`
  const resolvedPreload = posterSrc
    ? preloadMetadata
      ? 'metadata'
      : 'none'
    : 'auto'

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={updateSpotlightCoords}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${copy.openPrefix} ${reel.title}`}
      className="spotlight-card group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#111118] transition-all duration-300 hover:border-[#A855F7]/50 hover:shadow-[0_0_36px_rgba(168,85,247,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] active:scale-[0.99]"
    >
      {!hasError ? (
        <video
          ref={videoRef}
          src={resolvedSrc}
          poster={posterSrc}
          muted
          loop
          playsInline
          preload={resolvedPreload}
          onLoadedData={handleLoadedData}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#161024] via-[#111118] to-[#0A0A0F] p-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 text-[#A855F7] shadow-[0_0_24px_rgba(168,85,247,0.25)] transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-1 h-7 w-7 fill-current" />
          </div>
          <span className="text-xs font-medium tracking-widest text-[#A855F7]/80 uppercase">
            {copy.previewLabel}
          </span>
        </div>
      )}

      {/* Subtle gradient overlay for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/25 to-black/30" />

      {/* Touch / mobile high-contrast center Play icon */}
      {!hasError && (
        <div className="pointer-events-none absolute inset-0 hidden items-center justify-center [@media(hover:none),(pointer:coarse)]:flex">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/35 bg-black/75 text-white shadow-[0_4px_24px_rgba(0,0,0,0.75)] backdrop-blur-md">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>
        </div>
      )}

      {/* Top badge */}
      <div className="absolute top-4 right-4 left-4 z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-white/15 bg-black/65 px-2 py-1 font-mono text-[10px] font-semibold text-[#C084FC] backdrop-blur-md">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
            {reel.category}
          </span>
        </div>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all duration-300 ${
            isHovered ? 'border-[#A855F7] bg-[#A855F7] text-white' : ''
          }`}
        >
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </span>
      </div>

      {/* Bottom info */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-5">
        <div className="mb-2.5 hidden items-center gap-1.5 rounded-full border border-[#A855F7]/60 bg-black/80 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md [@media(hover:none),(pointer:coarse)]:inline-flex">
          <Volume2 className="h-3.5 w-3.5 text-[#C084FC]" />
          <span>{copy.watchWithAudio}</span>
        </div>
        <h3 className="text-lg font-bold tracking-tight text-white">
          {reel.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-300">
          {reel.description}
        </p>
      </div>
    </motion.article>
  )
}

export function Portfolio({
  locale,
  reels,
}: {
  locale: Locale
  reels: ReelItem[]
}) {
  const copy = PORTFOLIO_COPY[locale]
  const sectionRef = useRef<HTMLElement | null>(null)
  const videoMapRef = useRef<Map<string, HTMLVideoElement>>(new Map())
  const [isSectionInView, setIsSectionInView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [modalVideoError, setModalVideoError] = useState(false)

  const selectedReel =
    selectedIndex !== null ? reels[selectedIndex] : null

  const registerVideo = useCallback(
    (id: string, el: HTMLVideoElement | null) => {
      if (el) {
        videoMapRef.current.set(id, el)
      } else {
        videoMapRef.current.delete(id)
      }
    },
    [],
  )

  const pauseOtherPreviews = useCallback((exceptId?: string) => {
    videoMapRef.current.forEach((video, id) => {
      if (id !== exceptId) {
        video.pause()
        video.currentTime = 0.1
      }
    })
  }, [])

  const openModal = useCallback(
    (index: number) => {
      pauseOtherPreviews()
      setSelectedIndex(index)
    },
    [pauseOtherPreviews],
  )

  const closeModal = useCallback(() => {
    setSelectedIndex(null)
  }, [])

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + reels.length) % reels.length,
    )
  }, [reels.length])

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % reels.length,
    )
  }, [reels.length])

  useEffect(() => {
    if (isSectionInView) return
    const target = sectionRef.current
    if (!target || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsSectionInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [isSectionInView])

  useEffect(() => {
    setModalVideoError(false)
  }, [selectedIndex])

  useEffect(() => {
    if (selectedIndex === null) return

    pauseOtherPreviews()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal()
      } else if (event.key === 'ArrowLeft') {
        showPrev()
      } else if (event.key === 'ArrowRight') {
        showNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [selectedIndex, pauseOtherPreviews, closeModal, showPrev, showNext])

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="relative bg-[#07070A] px-6 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 flex flex-col items-start justify-between gap-4 border-b border-white/[0.06] pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#A855F7] uppercase">
              <Film className="h-3.5 w-3.5" />
              01 / Selected Works
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Reels &amp; Short-Form
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {copy.sectionDesc}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {reels.map((reel, index) => (
            <ReelCard
              key={reel.id}
              reel={reel}
              index={index}
              copy={copy}
              preloadMetadata={isSectionInView}
              registerVideo={registerVideo}
              onPreviewStart={pauseOtherPreviews}
              onSelect={() => openModal(index)}
            />
          ))}
        </div>
      </div>

      {/* Cinematic Fullscreen Modal */}
      <AnimatePresence>
        {selectedReel && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reel-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-white/15 bg-[#111118] shadow-[0_0_60px_rgba(168,85,247,0.2)] md:grid-cols-[minmax(0,340px)_1fr]"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label={copy.closeModal}
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-300 transition hover:border-[#A855F7] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Video Player */}
              <div className="flex aspect-[9/16] max-h-[75vh] w-full items-center justify-center bg-black md:max-h-[600px]">
                {!modalVideoError ? (
                  <video
                    key={selectedReel.id}
                    src={selectedReel.videoSrc}
                    poster={selectedReel.poster}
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
                      {copy.videoNotLoaded}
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
                  <h3
                    id="reel-modal-title"
                    className="mt-4 text-2xl font-bold text-white"
                  >
                    {selectedReel.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {selectedReel.description}
                  </p>

                  <div className="mt-6">
                    <h4 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                      {copy.softwareUsed}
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

                <div className="mt-8 space-y-4 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={showPrev}
                      aria-label={copy.prevAria}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A855F7] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] active:scale-[0.97]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>{copy.prevLabel}</span>
                    </button>
                    <span className="font-mono text-xs font-medium text-zinc-400 tabular-nums">
                      {selectedIndex + 1} / {reels.length}
                    </span>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label={copy.nextAria}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A855F7] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] active:scale-[0.97]"
                    >
                      <span>{copy.nextLabel}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {copy.modalHint}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
