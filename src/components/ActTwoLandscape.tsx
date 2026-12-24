import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { LandscapeShowcase } from '../data/content'
import { CINEMA_SPRING } from '../lib/motion'

interface ActTwoLandscapeProps {
  showcase: LandscapeShowcase
  isModalOpen: boolean
  onOpenVideo: (index: number) => void
}

export function ActTwoLandscape({
  showcase,
  isModalOpen,
  onOpenVideo,
}: ActTwoLandscapeProps) {
  const wrapperRef = useRef<HTMLElement | null>(null)
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  const [errorIds, setErrorIds] = useState<Record<string, boolean>>({})

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, CINEMA_SPRING)

  // Continuous entry (0.08 -> 0.30) + editorial split (0.35 -> 0.72)
  const leftX = useTransform(
    smoothProgress,
    [0.08, 0.3, 0.35, 0.72],
    ['-12vw', '0vw', '0vw', '-6vw'],
  )
  const leftY = useTransform(smoothProgress, [0.08, 0.3], [40, 0])
  const leftOpacity = useTransform(smoothProgress, [0.08, 0.3], [0, 1])
  const leftScale = useTransform(smoothProgress, [0.35, 0.72], [1, 0.72])
  const leftRotateY = useTransform(smoothProgress, [0.35, 0.72], [0, 14])

  const rightX = useTransform(
    smoothProgress,
    [0.08, 0.3, 0.35, 0.72],
    ['12vw', '0vw', '0vw', '6vw'],
  )
  const rightY = useTransform(smoothProgress, [0.08, 0.3], [40, 0])
  const rightOpacity = useTransform(smoothProgress, [0.08, 0.3], [0, 1])
  const rightScale = useTransform(smoothProgress, [0.35, 0.72], [1, 0.72])
  const rightRotateY = useTransform(smoothProgress, [0.35, 0.72], [0, -14])

  // Center editorial typography reveals cleanly in the opened corridor
  const centerOpacity = useTransform(smoothProgress, [0.35, 0.72], [0, 1])
  const centerY = useTransform(smoothProgress, [0.35, 0.72], [16, 0])
  const centerScale = useTransform(smoothProgress, [0.35, 0.72], [0.94, 1])

  // Continuous exit toward About (0.78 -> 0.96)
  const stageY = useTransform(smoothProgress, [0.78, 0.96], [0, -40])
  const stageScale = useTransform(smoothProgress, [0.78, 0.96], [1, 0.95])
  const stageOpacity = useTransform(smoothProgress, [0.78, 0.96], [1, 0])

  const pauseAll = useCallback((exceptId?: string) => {
    videoRefs.current.forEach((video, id) => {
      if (id !== exceptId) {
        video.pause()
        if (video.readyState >= 2) {
          video.currentTime = 0.1
        }
      }
    })
  }, [])

  useEffect(() => {
    if (isModalOpen) {
      pauseAll()
    }
  }, [isModalOpen, pauseAll])

  const videos = showcase.videos.slice(0, 2)

  return (
    <section
      id="landscape"
      ref={wrapperRef}
      aria-label="16:9 landscape showcase"
      className="relative min-h-[205vh] w-full bg-[#050505]"
    >
      <div
        style={{ perspective: '1400px' }}
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip px-6"
      >
        <motion.div
          style={{ y: stageY, scale: stageScale, opacity: stageOpacity }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {/* Center Typography — DaVinci Resolve / Professional work */}
          <motion.div
            style={{
              opacity: centerOpacity,
              y: centerY,
              scale: centerScale,
            }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center select-none"
          >
            <h2 className="max-w-[12ch] text-[clamp(1.65rem,2.6vw,2.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
              {showcase.centerTitle}
            </h2>
            <p className="mt-3 font-mono text-[clamp(0.65rem,0.8vw,0.8rem)] tracking-[0.24em] text-[#8A8A8A] uppercase">
              {showcase.centerSubtitle}
            </p>
          </motion.div>

          {/* Dual 16:9 Monitors */}
          <div className="relative z-20 flex w-full items-center justify-center gap-5 xl:gap-7">
            {videos.map((item, index) => {
              const isLeft = index === 0
              const hasVideo = Boolean(item.videoSrc) && !errorIds[item.id]
              const motionStyle = isLeft
                ? {
                    scale: leftScale,
                    x: leftX,
                    y: leftY,
                    opacity: leftOpacity,
                    rotateY: leftRotateY,
                  }
                : {
                    scale: rightScale,
                    x: rightX,
                    y: rightY,
                    opacity: rightOpacity,
                    rotateY: rightRotateY,
                  }

            return (
              <motion.div
                key={item.id}
                style={{
                  ...motionStyle,
                  transformOrigin: 'center center',
                }}
                className="w-[42vw] max-w-[660px] shrink-0"
              >
                <button
                  type="button"
                  onMouseEnter={() => {
                    if (!hasVideo) return
                    pauseAll(item.id)
                    videoRefs.current
                      .get(item.id)
                      ?.play()
                      .catch(() => {})
                  }}
                  onMouseLeave={() => {
                    if (!hasVideo) return
                    const video = videoRefs.current.get(item.id)
                    if (video) {
                      video.pause()
                      if (video.readyState >= 2) video.currentTime = 0.1
                    }
                  }}
                  onClick={() => onOpenVideo(index)}
                  aria-label={`Open ${item.title}`}
                  className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-[4px] border border-[#F2F0EB]/14 bg-[#0C0C0C] text-left transition-colors duration-300 hover:border-[#F2F0EB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                >
                  {hasVideo ? (
                    <video
                      ref={(el) => {
                        if (el) videoRefs.current.set(item.id, el)
                        else videoRefs.current.delete(item.id)
                      }}
                      src={`${item.videoSrc}#t=0.1`}
                      poster={item.poster || undefined}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onError={() =>
                        setErrorIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-5 sm:p-7">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] tracking-[0.22em] text-[#8A8A8A] uppercase tabular-nums">
                          16:9 • SLOT {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="h-px w-8 bg-[#F2F0EB]/18" />
                      </div>

                      <div className="flex flex-col items-center justify-center gap-2 text-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F2F0EB]/18 text-[#8A8A8A] transition-colors duration-200 group-hover:border-[#F2F0EB]/55 group-hover:text-[#F2F0EB]">
                          <Play className="ml-0.5 h-4 w-4" />
                        </span>
                      </div>

                      <div className="flex items-end justify-between gap-4 border-t border-[#F2F0EB]/10 pt-3.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium tracking-tight text-[#F2F0EB]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                            {item.category}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#8A8A8A] uppercase">
                          Ready
                        </span>
                      </div>
                    </div>
                  )}

                  {hasVideo && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050505]/85 to-transparent"
                      />
                      <div className="pointer-events-none absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F2F0EB]">
                            {item.title}
                          </p>
                          <p className="font-mono text-[10px] tracking-[0.16em] text-[#8A8A8A] uppercase">
                            {item.category}
                          </p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F2F0EB]/40 bg-[#050505]/70 text-[#F2F0EB] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        </span>
                      </div>
                    </>
                  )}
                </button>
              </motion.div>
            )
          })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
