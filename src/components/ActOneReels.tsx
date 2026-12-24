import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ContactInfo, ReelItem, ScrollytellingCopy } from '../data/content'
import { CINEMA_EASE, CINEMA_SPRING } from '../lib/motion'
import { ContactRow } from './ContactRow'

const PREVIEW_TIME = 1.2

interface ActOneReelsProps {
  reels: ReelItem[]
  copy: ScrollytellingCopy
  contact: ContactInfo
  selectedPackage: string | null
  isModalOpen: boolean
  onOpenReel: (index: number) => void
}

export function ActOneReels({
  reels,
  copy,
  contact,
  selectedPackage,
  isModalOpen,
  onOpenReel,
}: ActOneReelsProps) {
  const wrapperRef = useRef<HTMLElement | null>(null)
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [errorIds, setErrorIds] = useState<Record<string, boolean>>({})
  const [contactsInteractive, setContactsInteractive] = useState(false)
  const [stageInteractive, setStageInteractive] = useState(true)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, CINEMA_SPRING)

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const activeContacts = latest >= 0.45 && latest <= 0.85
    const activeStage = latest <= 0.85
    setContactsInteractive((prev) =>
      prev === activeContacts ? prev : activeContacts,
    )
    setStageInteractive((prev) => (prev === activeStage ? prev : activeStage))
  })

  // Phase A: side editorial copy enters (0.04 -> 0.30)
  const leftOpacity = useTransform(smoothProgress, [0.04, 0.3], [0, 1])
  const leftX = useTransform(smoothProgress, [0.04, 0.3], [-48, 0])
  const rightOpacity = useTransform(smoothProgress, [0.04, 0.3], [0, 1])
  const rightX = useTransform(smoothProgress, [0.04, 0.3], [48, 0])

  // Gentle rescale for editorial breathing room
  const reelsScale = useTransform(smoothProgress, [0.04, 0.3], [1, 0.9])

  // Phase B: ContactRow emerges beneath the reels (0.32 -> 0.62)
  const contactsOpacity = useTransform(smoothProgress, [0.32, 0.62], [0, 1])
  const contactsY = useTransform(smoothProgress, [0.32, 0.62], [36, 0])

  // Phase C: continuous exit toward Act 2 (0.72 -> 1.00)
  const stageY = useTransform(smoothProgress, [0.72, 1], [0, -56])
  const stageScale = useTransform(smoothProgress, [0.72, 1], [1, 0.94])
  const stageOpacity = useTransform(smoothProgress, [0.72, 1], [1, 0])

  // Scroll micro-indicator disappears on first scroll
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.08], [1, 0])

  const pauseAll = useCallback((exceptId?: string) => {
    videoRefs.current.forEach((video, id) => {
      if (id !== exceptId) {
        video.pause()
        if (video.readyState >= 2) {
          video.currentTime = PREVIEW_TIME
        }
      }
    })
  }, [])

  useEffect(() => {
    if (isModalOpen) {
      pauseAll()
      setHoveredId(null)
    }
  }, [isModalOpen, pauseAll])

  const handleMouseEnter = (id: string) => {
    setHoveredId(id)
    pauseAll(id)
    const video = videoRefs.current.get(id)
    if (video && !errorIds[id]) {
      video.play().catch(() => {
        // Ignore browser hover autoplay policies
      })
    }
  }

  const handleMouseLeave = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev))
    const video = videoRefs.current.get(id)
    if (video && !errorIds[id]) {
      video.pause()
      if (video.readyState >= 2) {
        video.currentTime = PREVIEW_TIME
      }
    }
  }

  const registerVideo = useCallback(
    (id: string, el: HTMLVideoElement | null) => {
      if (el) {
        videoRefs.current.set(id, el)
      } else {
        videoRefs.current.delete(id)
      }
    },
    [],
  )

  return (
    <section
      id="reels"
      ref={wrapperRef}
      aria-label="Selected reels showcase"
      className="relative min-h-[210vh] w-full bg-[#050505]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip px-8 xl:px-14">
        <motion.div
          style={{ y: stageY, scale: stageScale, opacity: stageOpacity }}
          className={`relative flex h-full w-full items-center justify-center ${
            stageInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
        {/* Left Editorial Copy — absolute, zero layout interference */}
        <motion.div
          style={{ opacity: leftOpacity, x: leftX }}
          className="pointer-events-none absolute top-1/2 left-[max(5rem,6vw)] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-left select-none xl:left-[8vw]"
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

        {/* Center 3 Reels — Always Symmetrically Centered + 3D Entrance */}
        <motion.div
          style={{ scale: reelsScale }}
          className="relative z-10"
        >
          <div
            style={{ perspective: '1400px' }}
            className="flex items-center justify-center gap-5 xl:gap-7"
          >
          {reels.slice(0, 3).map((reel, index) => {
            const isHovered = hoveredId === reel.id
            const hasError = Boolean(errorIds[reel.id])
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
                onMouseEnter={() => handleMouseEnter(reel.id)}
                onMouseLeave={() => handleMouseLeave(reel.id)}
                onClick={() => onOpenReel(index)}
                aria-label={`Play ${reel.title} with sound`}
                className="group relative block aspect-[9/16] w-[min(21.4vh,15.5vw)] shrink-0 cursor-pointer overflow-hidden rounded-[4px] border border-[#F2F0EB]/14 bg-[#0C0C0C] text-left transition-colors duration-300 hover:border-[#F2F0EB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] lg:w-[min(23.6vh,15.5vw)] xl:w-[min(25.9vh,15.5vw)]"
              >
                {!hasError ? (
                  <video
                    ref={(el) => registerVideo(reel.id, el)}
                    src={`${reel.videoSrc}#t=${PREVIEW_TIME}`}
                    poster={reel.poster || undefined}
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onLoadedData={(e) => {
                      if (e.currentTarget.currentTime < PREVIEW_TIME - 0.1) {
                        e.currentTarget.currentTime = PREVIEW_TIME
                      }
                    }}
                    onError={() =>
                      setErrorIds((prev) => ({ ...prev, [reel.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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

        {/* Right Editorial Copy — absolute, zero layout interference */}
        <motion.div
          style={{ opacity: rightOpacity, x: rightX }}
          className="pointer-events-none absolute top-1/2 right-[6vw] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-right select-none xl:right-[8vw]"
        >
          <p className="ml-auto max-w-[18ch] text-xl leading-[1.3] font-light tracking-[-0.01em] text-[#F2F0EB]/92 xl:text-2xl">
            {copy.rightCopy}
          </p>
        </motion.div>

        {/* Phase B: 3 Contacts Row beneath the 3 Reels */}
        <motion.div
          style={{ opacity: contactsOpacity, y: contactsY }}
          className={`absolute bottom-[8vh] left-1/2 z-20 w-full max-w-2xl -translate-x-1/2 px-6 xl:bottom-[10vh] ${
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
          className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
        >
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#8A8A8A] uppercase">
            Scroll
          </span>
          <span className="h-6 w-px bg-gradient-to-b from-[#F2F0EB]/45 to-transparent" />
        </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
