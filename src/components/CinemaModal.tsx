import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { ReelItem } from '../data/content'

export interface CinemaMediaItem extends ReelItem {
  aspect: '9/16' | '16/9'
}

interface CinemaModalProps {
  items: CinemaMediaItem[]
  selectedIndex: number | null
  onClose: () => void
  onChangeIndex: (index: number) => void
}

export function CinemaModal({
  items,
  selectedIndex,
  onClose,
  onChangeIndex,
}: CinemaModalProps) {
  const [videoError, setVideoError] = useState(false)
  const current =
    selectedIndex !== null && items[selectedIndex] ? items[selectedIndex] : null

  const showPrev = useCallback(() => {
    if (selectedIndex === null || items.length <= 1) return
    onChangeIndex((selectedIndex - 1 + items.length) % items.length)
  }, [selectedIndex, items.length, onChangeIndex])

  const showNext = useCallback(() => {
    if (selectedIndex === null || items.length <= 1) return
    onChangeIndex((selectedIndex + 1) % items.length)
  }, [selectedIndex, items.length, onChangeIndex])

  useEffect(() => {
    setVideoError(false)
  }, [selectedIndex])

  useEffect(() => {
    if (selectedIndex === null) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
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
  }, [selectedIndex, onClose, showPrev, showNext])

  const isLandscape = current?.aspect === '16/9'

  return (
    <AnimatePresence>
      {current && selectedIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/92 p-4 sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cinema-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full overflow-hidden rounded-[4px] border border-[#F2F0EB]/16 bg-[#0C0C0C] ${
              isLandscape
                ? 'flex max-w-5xl flex-col'
                : 'grid max-w-4xl grid-cols-1 md:grid-cols-[minmax(0,360px)_1fr]'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#F2F0EB]/20 bg-[#050505]/85 text-[#F2F0EB] transition-colors hover:border-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#050505] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB]"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className={`flex items-center justify-center bg-[#050505] ${
                isLandscape
                  ? 'aspect-video max-h-[66vh] w-full'
                  : 'aspect-[9/16] max-h-[70vh] w-full md:max-h-[640px]'
              }`}
            >
              {current.videoSrc && !videoError ? (
                <video
                  key={current.id}
                  src={current.videoSrc}
                  poster={current.poster || undefined}
                  controls
                  autoPlay
                  playsInline
                  onError={() => setVideoError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#F2F0EB]/20 text-[#8A8A8A]">
                    <Play className="ml-0.5 h-5 w-5" />
                  </div>
                  <p className="text-xs tracking-[0.16em] text-[#8A8A8A] uppercase">
                    Video not uploaded yet
                  </p>
                </div>
              )}
            </div>

            <div
              className={`flex flex-col justify-between p-6 sm:p-8 ${
                isLandscape
                  ? 'border-t border-[#F2F0EB]/12 md:flex-row md:items-end md:gap-8'
                  : 'border-t border-[#F2F0EB]/12 md:border-t-0 md:border-l'
              }`}
            >
              <div className={isLandscape ? 'max-w-xl' : ''}>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#8A8A8A] uppercase">
                  {current.category} • {current.aspect}
                </span>
                <h3
                  id="cinema-modal-title"
                  className="mt-2.5 text-xl font-medium tracking-tight text-[#F2F0EB] sm:text-2xl"
                >
                  {current.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#8A8A8A]">
                  {current.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {current.software.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-[2px] border border-[#F2F0EB]/14 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#F2F0EB]/80 uppercase"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`space-y-3 ${
                  isLandscape
                    ? 'mt-6 shrink-0 md:mt-0'
                    : 'mt-8 border-t border-[#F2F0EB]/12 pt-5'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous video"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[#F2F0EB]/18 px-3 text-[11px] font-medium tracking-[0.12em] text-[#F2F0EB] uppercase transition-colors hover:border-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#050505] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="font-mono text-[11px] text-[#8A8A8A] tabular-nums">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(items.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next video"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[#F2F0EB]/18 px-3 text-[11px] font-medium tracking-[0.12em] text-[#F2F0EB] uppercase transition-colors hover:border-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#050505] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#8A8A8A]/70">
                  ESC to close • ← → to navigate
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
