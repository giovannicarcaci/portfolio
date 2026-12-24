import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  ContactInfo,
  LandscapeShowcase,
  ReelItem,
  ScrollytellingCopy,
} from '../data/content'
import { CINEMA_EASE } from '../lib/motion'
import { ContactRow } from './ContactRow'

const PREVIEW_TIME = 1.2

type InteractiveLayer = 'reels' | 'reels-contacts' | 'landscape' | 'none'

interface ActOpeningStageProps {
  reels: ReelItem[]
  copy: ScrollytellingCopy
  contact: ContactInfo
  showcase: LandscapeShowcase
  selectedPackage: string | null
  isModalOpen: boolean
  onOpenReel: (index: number) => void
  onOpenLandscape: (index: number) => void
}

export function ActOpeningStage({
  reels,
  copy,
  contact,
  showcase,
  selectedPackage,
  isModalOpen,
  onOpenReel,
  onOpenLandscape,
}: ActOpeningStageProps) {
  const stageRef = useRef<HTMLElement | null>(null)
  const reelVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  const landscapeVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  const [hoveredReelId, setHoveredReelId] = useState<string | null>(null)
  const [reelErrorIds, setReelErrorIds] = useState<Record<string, boolean>>({})
  const [landscapeErrorIds, setLandscapeErrorIds] = useState<
    Record<string, boolean>
  >({})
  const [activeLayer, setActiveLayer] = useState<InteractiveLayer>('reels')

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    let next: InteractiveLayer = 'none'
    if (p < 0.35) {
      next = 'reels'
    } else if (p <= 0.6) {
      next = 'reels-contacts'
    } else if (p >= 0.7) {
      next = 'landscape'
    }
    setActiveLayer((prev) => (prev === next ? prev : next))
  })

  const reelsInteractive =
    activeLayer === 'reels' || activeLayer === 'reels-contacts'
  const contactsInteractive = activeLayer === 'reels-contacts'
  const landscapeInteractive = activeLayer === 'landscape'

  // Level 1: Reels + editorial copy (0.00 -> 0.50, exit 0.52 -> 0.72)
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.03], [1, 0])

  const leftEnterX = useTransform(scrollYProgress, [0, 0.25], [-48, 0])
  const leftEnterOpacity = useTransform(scrollYProgress, [0, 0.25], [0, 1])
  const leftExitX = useTransform(scrollYProgress, [0.52, 0.72], ['0vw', '-10vw'])
  const leftExitY = useTransform(scrollYProgress, [0.52, 0.72], ['0vh', '-6vh'])
  const leftExitOpacity = useTransform(scrollYProgress, [0.52, 0.72], [1, 0])

  const rightEnterX = useTransform(scrollYProgress, [0, 0.25], [48, 0])
  const rightEnterOpacity = useTransform(scrollYProgress, [0, 0.25], [0, 1])
  const rightExitX = useTransform(scrollYProgress, [0.52, 0.72], ['0vw', '10vw'])
  const rightExitY = useTransform(scrollYProgress, [0.52, 0.72], ['0vh', '-6vh'])
  const rightExitOpacity = useTransform(scrollYProgress, [0.52, 0.72], [1, 0])

  const reelsEnterScale = useTransform(scrollYProgress, [0, 0.25], [1, 0.9])
  const reelsExitY = useTransform(scrollYProgress, [0.52, 0.72], ['0vh', '-18vh'])
  const reelsExitScale = useTransform(scrollYProgress, [0.52, 0.72], [1, 0.88])
  const reelsExitOpacity = useTransform(scrollYProgress, [0.52, 0.72], [1, 0])

  const contactsOpacity = useTransform(
    scrollYProgress,
    [0.25, 0.5, 0.52, 0.72],
    [0, 1, 1, 0],
  )
  const contactsY = useTransform(
    scrollYProgress,
    [0.25, 0.5, 0.52, 0.72],
    [36, 0, 0, 36],
  )

  // Level 2: 2x 16:9 monitors (enter 0.55 -> 0.75, DaVinci 0.78 -> 1.00)
  const slotLeftX = useTransform(
    scrollYProgress,
    [0.55, 0.75, 0.78, 1],
    ['-14vw', '0vw', '0vw', '-6vw'],
  )
  const slotLeftY = useTransform(scrollYProgress, [0.55, 0.75], ['16vh', '0vh'])
  const slotLeftScale = useTransform(
    scrollYProgress,
    [0.55, 0.75, 0.78, 1],
    [0.88, 1, 1, 0.72],
  )
  const slotLeftOpacity = useTransform(scrollYProgress, [0.55, 0.75], [0, 1])
  const slotLeftRotateY = useTransform(scrollYProgress, [0.78, 1], [0, 14])

  const slotRightX = useTransform(
    scrollYProgress,
    [0.55, 0.75, 0.78, 1],
    ['14vw', '0vw', '0vw', '6vw'],
  )
  const slotRightY = useTransform(scrollYProgress, [0.55, 0.75], ['16vh', '0vh'])
  const slotRightScale = useTransform(
    scrollYProgress,
    [0.55, 0.75, 0.78, 1],
    [0.88, 1, 1, 0.72],
  )
  const slotRightOpacity = useTransform(scrollYProgress, [0.55, 0.75], [0, 1])
  const slotRightRotateY = useTransform(scrollYProgress, [0.78, 1], [0, -14])

  const centerOpacity = useTransform(scrollYProgress, [0.78, 1], [0, 1])
  const centerScale = useTransform(scrollYProgress, [0.78, 1], [0.94, 1])

  const pauseAllReels = useCallback((exceptId?: string) => {
    reelVideoRefs.current.forEach((video, id) => {
      if (id !== exceptId) {
        video.pause()
        if (video.readyState >= 2) {
          video.currentTime = PREVIEW_TIME
        }
      }
    })
  }, [])

  const pauseAllLandscape = useCallback((exceptId?: string) => {
    landscapeVideoRefs.current.forEach((video, id) => {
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
      pauseAllReels()
      pauseAllLandscape()
      setHoveredReelId(null)
    }
  }, [isModalOpen, pauseAllReels, pauseAllLandscape])

  const handleReelMouseEnter = (id: string) => {
    setHoveredReelId(id)
    pauseAllReels(id)
    const video = reelVideoRefs.current.get(id)
    if (video && !reelErrorIds[id]) {
      video.play().catch(() => {
        // Ignore browser hover autoplay policies
      })
    }
  }

  const handleReelMouseLeave = (id: string) => {
    setHoveredReelId((prev) => (prev === id ? null : prev))
    const video = reelVideoRefs.current.get(id)
    if (video && !reelErrorIds[id]) {
      video.pause()
      if (video.readyState >= 2) {
        video.currentTime = PREVIEW_TIME
      }
    }
  }

  const registerReelVideo = useCallback(
    (id: string, el: HTMLVideoElement | null) => {
      if (el) {
        reelVideoRefs.current.set(id, el)
      } else {
        reelVideoRefs.current.delete(id)
      }
    },
    [],
  )

  const videos = showcase.videos.slice(0, 2)

  return (
    <section
      id="reels"
      data-stage="reels-landscape"
      ref={stageRef}
      aria-label="Selected reels and 16:9 landscape showcase"
      className="relative h-[400vh] w-full bg-[#050505]"
    >
      {/* Compatibility anchor for #landscape at beat 3 (0.75 * 300vh) */}
      <div
        id="landscape"
        aria-hidden="true"
        className="pointer-events-none absolute top-[225vh] left-0 h-px w-px"
      />

      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip px-6 lg:px-8 xl:px-14">
        {/* ================= LEVEL 1: 3 REELS + COPY + CONTACTS ================= */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 xl:px-14">
          {/* Left Editorial Copy */}
          <motion.div
            style={{ opacity: leftEnterOpacity, x: leftEnterX }}
            className="pointer-events-none absolute top-1/2 left-[max(5rem,6vw)] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-left will-change-transform select-none xl:left-[8vw]"
          >
            <motion.div
              style={{
                opacity: leftExitOpacity,
                x: leftExitX,
                y: leftExitY,
              }}
              className="will-change-transform"
            >
              <h1
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-4xl leading-[0.98] font-normal tracking-[-0.015em] text-[#F2F0EB] xl:text-[3.4rem]"
              >
                {copy.leftTitle}
              </h1>
              <p className="mt-3 max-w-[26ch] text-sm leading-relaxed tracking-[0.01em] text-[#A0A0A0] xl:text-[15px]">
                {copy.leftSubtitle}
              </p>
            </motion.div>
          </motion.div>

          {/* Center 3 Reels — Scroll Exit wrapper > Scroll Scale wrapper > 3D Mount Entrance */}
          <motion.div
            style={{
              y: reelsExitY,
              scale: reelsExitScale,
              opacity: reelsExitOpacity,
            }}
            className={`relative z-10 will-change-transform ${
              reelsInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <motion.div
              style={{ scale: reelsEnterScale }}
              className="will-change-transform"
            >
              <div
                style={{ perspective: '1400px' }}
                className="flex items-center justify-center gap-5 xl:gap-7"
              >
                {reels.slice(0, 3).map((reel, index) => {
                  const isHovered = hoveredReelId === reel.id
                  const hasError = Boolean(reelErrorIds[reel.id])
                  return (
                    <motion.button
                      key={reel.id}
                      type="button"
                      initial={{ y: '110vh', rotateX: 68, scale: 0.9, opacity: 1 }}
                      animate={{ y: 0, rotateX: 0, scale: 1, opacity: 1 }}
                      transition={{
                        duration: 1.55,
                        delay: 0.1 + index * 0.14,
                        ease: CINEMA_EASE,
                      }}
                      style={{ transformOrigin: 'center bottom' }}
                      onMouseEnter={() => handleReelMouseEnter(reel.id)}
                      onMouseLeave={() => handleReelMouseLeave(reel.id)}
                      onClick={() => onOpenReel(index)}
                      tabIndex={reelsInteractive ? 0 : -1}
                      aria-label={`Play ${reel.title} with sound`}
                      className="group relative block aspect-[9/16] w-[min(21.4vh,15.5vw)] shrink-0 cursor-pointer overflow-hidden rounded-[4px] border border-[#F2F0EB]/14 bg-[#0C0C0C] text-left transition-colors duration-300 hover:border-[#F2F0EB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] lg:w-[min(23.6vh,15.5vw)] xl:w-[min(25.9vh,15.5vw)]"
                    >
                      {!hasError ? (
                        <video
                          ref={(el) => registerReelVideo(reel.id, el)}
                          src={`${reel.videoSrc}#t=${PREVIEW_TIME}`}
                          poster={reel.poster || undefined}
                          muted
                          loop
                          playsInline
                          preload="auto"
                          onLoadedData={(e) => {
                            if (
                              e.currentTarget.currentTime <
                              PREVIEW_TIME - 0.1
                            ) {
                              e.currentTarget.currentTime = PREVIEW_TIME
                            }
                          }}
                          onError={() =>
                            setReelErrorIds((prev) => ({
                              ...prev,
                              [reel.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#0C0C0C]">
                          <Play className="h-5 w-5 text-[#8A8A8A]" />
                        </div>
                      )}

                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F2F0EB]/45 bg-[#050505]/60 text-[#F2F0EB] backdrop-blur-sm transition-opacity duration-200 ${
                          isHovered ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* Right Editorial Copy */}
          <motion.div
            style={{ opacity: rightEnterOpacity, x: rightEnterX }}
            className="pointer-events-none absolute top-1/2 right-[6vw] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-right will-change-transform select-none xl:right-[8vw]"
          >
            <motion.div
              style={{
                opacity: rightExitOpacity,
                x: rightExitX,
                y: rightExitY,
              }}
              className="will-change-transform"
            >
              <p className="ml-auto max-w-[18ch] text-xl leading-[1.3] font-light tracking-[-0.01em] text-[#F2F0EB]/92 xl:text-2xl">
                {copy.rightCopy}
              </p>
            </motion.div>
          </motion.div>

          {/* ContactRow beneath the 3 Reels */}
          <motion.div
            style={{ opacity: contactsOpacity, y: contactsY }}
            className={`absolute bottom-[8vh] left-1/2 z-20 w-full max-w-2xl -translate-x-1/2 px-6 will-change-transform xl:bottom-[10vh] ${
              contactsInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <ContactRow
              contact={contact}
              selectedPackage={selectedPackage}
              interactive={contactsInteractive}
            />
          </motion.div>

          {/* Discreet bottom scroll micro-indicator */}
          <motion.div
            style={{ opacity: scrollHintOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 will-change-transform"
          >
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#8A8A8A] uppercase">
              Scroll
            </span>
            <span className="h-6 w-px bg-gradient-to-b from-[#F2F0EB]/45 to-transparent" />
          </motion.div>
        </div>

        {/* ================= LEVEL 2: 2x 16:9 LANDSCAPE + DAVINCI RESOLVE ================= */}
        <div
          style={{ perspective: '1400px' }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-6"
        >
          {/* Center Typography — DaVinci Resolve / Professional work */}
          <motion.div
            style={{
              opacity: centerOpacity,
              scale: centerScale,
            }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center will-change-transform select-none"
          >
            <h2 className="max-w-[12ch] text-[clamp(1.65rem,2.6vw,2.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
              {showcase.centerTitle}
            </h2>
            <p className="mt-3 font-mono text-[clamp(0.65rem,0.8vw,0.8rem)] tracking-[0.24em] text-[#8A8A8A] uppercase">
              {showcase.centerSubtitle}
            </p>
          </motion.div>

          {/* Dual 16:9 Monitors */}
          <div
            className={`relative z-20 flex w-full items-center justify-center gap-5 xl:gap-7 ${
              landscapeInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {videos.map((item, index) => {
              const isLeft = index === 0
              const hasVideo =
                Boolean(item.videoSrc) && !landscapeErrorIds[item.id]
              const motionStyle = isLeft
                ? {
                    x: slotLeftX,
                    y: slotLeftY,
                    scale: slotLeftScale,
                    opacity: slotLeftOpacity,
                    rotateY: slotLeftRotateY,
                  }
                : {
                    x: slotRightX,
                    y: slotRightY,
                    scale: slotRightScale,
                    opacity: slotRightOpacity,
                    rotateY: slotRightRotateY,
                  }

              return (
                <motion.div
                  key={item.id}
                  style={{
                    ...motionStyle,
                    transformOrigin: 'center center',
                  }}
                  className="w-[42vw] max-w-[660px] shrink-0 will-change-transform"
                >
                  <button
                    type="button"
                    onMouseEnter={() => {
                      if (!hasVideo) return
                      pauseAllLandscape(item.id)
                      landscapeVideoRefs.current
                        .get(item.id)
                        ?.play()
                        .catch(() => {})
                    }}
                    onMouseLeave={() => {
                      if (!hasVideo) return
                      const video = landscapeVideoRefs.current.get(item.id)
                      if (video) {
                        video.pause()
                        if (video.readyState >= 2) video.currentTime = 0.1
                      }
                    }}
                    onClick={() => onOpenLandscape(index)}
                    tabIndex={landscapeInteractive ? 0 : -1}
                    aria-label={`Open ${item.title}`}
                    className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-[4px] border border-[#F2F0EB]/14 bg-[#0C0C0C] text-left transition-colors duration-300 hover:border-[#F2F0EB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                  >
                    {hasVideo ? (
                      <video
                        ref={(el) => {
                          if (el) landscapeVideoRefs.current.set(item.id, el)
                          else landscapeVideoRefs.current.delete(item.id)
                        }}
                        src={`${item.videoSrc}#t=0.1`}
                        poster={item.poster || undefined}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onError={() =>
                          setLandscapeErrorIds((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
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
        </div>
      </div>
    </section>
  )
}
