import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Play, Volume2, VolumeX } from 'lucide-react'
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { SiteContent } from '../data/content'
import { CINEMA_EASE } from '../lib/motion'
import { ContactRow } from './ContactRow'
import { buildWhatsappHref } from '../lib/whatsapp'
import type { FocusedVideoPayload, FocusVideoItem } from './DesktopVideoFocus'
import { Footer } from './Footer'
import { type BeamAnchorKey, LightBeamTrail } from './LightBeamTrail'

const PREVIEW_TIME = 1.2

function parsePreviewTime(src: string): number {
  const match = src.match(/#t=(\d+(?:\.\d+)?)/)
  return match ? Number.parseFloat(match[1]) : 0
}

function withPreviewFragment(src: string, fallbackTime: number): string {
  if (!src || src.includes('#t=')) return src
  return fallbackTime > 0 ? `${src}#t=${fallbackTime}` : src
}

interface HoverAudioToggleProps {
  isVisible: boolean
  isMuted: boolean
  onToggle: (e: MouseEvent<HTMLButtonElement>) => void
}

function HoverAudioToggle({
  isVisible,
  isMuted,
  onToggle,
}: HoverAudioToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
      aria-pressed={!isMuted}
      tabIndex={isVisible ? 0 : -1}
      className={`absolute right-2.5 bottom-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/95 backdrop-blur-sm transition-opacity duration-[200ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
        isVisible
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
    >
      {isMuted ? (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  )
}

export type SceneGroup =
  | 'reels'
  | 'landscape'
  | 'about'
  | 'clients'
  | 'packages'
  | 'contacts'

export function getSceneGroup(scene: number): SceneGroup {
  if (scene <= 2) return 'reels'
  if (scene <= 4) return 'landscape'
  if (scene === 5) return 'about'
  if (scene === 6) return 'clients'
  if (scene === 7) return 'packages'
  return 'contacts'
}

function splitPackageName(name: string, index: number) {
  const match = name.match(/^(\d{2})\.\s*(.+)$/)
  if (match) {
    return { num: match[1], label: match[2] }
  }
  return { num: String(index + 1).padStart(2, '0'), label: name }
}

interface DesktopSceneStageProps {
  scene: number
  content: SiteContent
  isModalOpen: boolean
  focusedCardKey: string | null
  onFocusVideo: (payload: FocusedVideoPayload) => void
  selectedPackage: string | null
  onSelectPackage: (name: string) => void
}

export function DesktopSceneStage({
  scene,
  content,
  isModalOpen,
  focusedCardKey,
  onFocusVideo,
  selectedPackage,
  onSelectPackage,
}: DesktopSceneStageProps) {
  const group = getSceneGroup(scene)
  const reels = useMemo(() => content.reels.slice(0, 3), [content.reels])
  const landscapeVideos = useMemo(
    () => content.landscapeShowcase.videos.slice(0, 2),
    [content.landscapeShowcase.videos],
  )
  const visibleCollabs = content.collaborations.items.filter(
    (item) => item.visible,
  )

  const hasLeftReelsRef = useRef(false)
  const isInitialReelsLoad = !hasLeftReelsRef.current

  useEffect(() => {
    if (group !== 'reels') {
      hasLeftReelsRef.current = true
    }
  }, [group])

  const stageRef = useRef<HTMLElement | null>(null)
  const [anchorElements, setAnchorElements] = useState<
    Partial<Record<BeamAnchorKey, HTMLElement | null>>
  >({})

  const anchorRefs = useMemo(() => {
    const bind = (key: BeamAnchorKey) => (el: HTMLElement | null) => {
      setAnchorElements((prev) =>
        prev[key] === el ? prev : { ...prev, [key]: el },
      )
    }
    return {
      reels: bind('reels'),
      landscape: bind('landscape'),
      about: bind('about'),
      clients: bind('clients'),
      packages: bind('packages'),
      contacts: bind('contacts'),
    }
  }, [])

  const reducedMotion = useReducedMotion()
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  const previewTimesRef = useRef<Map<string, number>>(new Map())
  const hoverTokenRef = useRef(0)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [isActuallyMuted, setIsActuallyMuted] = useState(false)
  const [reelErrorIds, setReelErrorIds] = useState<Record<string, boolean>>({})
  const [landscapeErrorIds, setLandscapeErrorIds] = useState<
    Record<string, boolean>
  >({})

  const soundEnabledRef = useRef(true)
  const audioUnlockedRef = useRef(false)
  const isModalOpenRef = useRef(isModalOpen)
  const groupRef = useRef(group)

  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  useEffect(() => {
    isModalOpenRef.current = isModalOpen
  }, [isModalOpen])

  useEffect(() => {
    groupRef.current = group
  }, [group])

  const registerVideo = useCallback(
    (key: string, previewTime: number) => (el: HTMLVideoElement | null) => {
      if (el) {
        videoRefs.current.set(key, el)
        previewTimesRef.current.set(key, previewTime)
      } else {
        videoRefs.current.delete(key)
        previewTimesRef.current.delete(key)
      }
    },
    [],
  )

  const stopVideoInstant = useCallback(
    (video: HTMLVideoElement, previewTime: number) => {
      video.pause()
      video.muted = true
      try {
        video.currentTime = previewTime
      } catch {
        // Ignore seek errors before metadata is loaded
      }
    },
    [],
  )

  const pauseAllVideos = useCallback(
    (exceptKey?: string) => {
      videoRefs.current.forEach((video, key) => {
        if (key !== exceptKey) {
          stopVideoInstant(video, previewTimesRef.current.get(key) ?? 0)
        }
      })
    },
    [stopVideoInstant],
  )

  const stopAllHoverPlayback = useCallback(() => {
    hoverTokenRef.current += 1
    setHoveredKey(null)
    pauseAllVideos()
  }, [pauseAllVideos])

  // Unlock browser audio flag on first user interaction
  useEffect(() => {
    const unlock = () => {
      audioUnlockedRef.current = true
    }

    window.addEventListener('pointerdown', unlock, {
      once: true,
      passive: true,
    })
    window.addEventListener('keydown', unlock, {
      once: true,
      passive: true,
    })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Stop playback on modal open
  useEffect(() => {
    if (isModalOpen) {
      stopAllHoverPlayback()
    }
  }, [isModalOpen, stopAllHoverPlayback])

  // Stop playback on any scene change
  useEffect(() => {
    stopAllHoverPlayback()
  }, [scene, stopAllHoverPlayback])

  // Stop immediately when tab goes to background
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        stopAllHoverPlayback()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [stopAllHoverPlayback])

  // Invalidate pending async play callbacks on unmount
  useEffect(() => {
    return () => {
      hoverTokenRef.current += 1
    }
  }, [])

  const handleToggleAudio = useCallback(
    (key: string) => (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      audioUnlockedRef.current = true

      const video = videoRefs.current.get(key)
      if (!video) return

      if (video.muted) {
        video.muted = false
        video.volume = 0.85
        soundEnabledRef.current = true
        setSoundEnabled(true)
        setIsActuallyMuted(false)
        video.play().catch(() => {})
      } else {
        video.muted = true
        soundEnabledRef.current = false
        setSoundEnabled(false)
        setIsActuallyMuted(true)
      }
    },
    [],
  )

  const handleVideoMouseEnter = useCallback(
    (key: string) => {
      const isReel = key.startsWith('reel-')
      const isLandscape = key.startsWith('landscape-')
      if (isModalOpenRef.current) return
      if (isReel && groupRef.current !== 'reels') return
      if (isLandscape && groupRef.current !== 'landscape') return

      const video = videoRefs.current.get(key)
      if (!video) return

      const token = ++hoverTokenRef.current
      pauseAllVideos(key)
      setHoveredKey(key)

      const resetToStart = () => {
        if (token !== hoverTokenRef.current) return
        try {
          video.currentTime = 0
        } catch {
          // Ignore seek errors
        }
      }

      if (video.readyState >= 1) {
        resetToStart()
      } else {
        video.addEventListener('loadedmetadata', resetToStart, { once: true })
      }

      if (soundEnabledRef.current) {
        video.muted = false
        video.volume = 0.85
        video
          .play()
          .then(() => {
            if (token !== hoverTokenRef.current) {
              video.pause()
              video.muted = true
              return
            }
            setIsActuallyMuted(false)
          })
          .catch(() => {
            if (token !== hoverTokenRef.current) return
            video.muted = true
            video.play().catch(() => {})
            setIsActuallyMuted(true)
          })
      } else {
        video.muted = true
        video.play().catch(() => {})
        setIsActuallyMuted(true)
      }
    },
    [pauseAllVideos],
  )

  const handleVideoMouseLeave = useCallback(
    (key: string) => {
      hoverTokenRef.current += 1
      const video = videoRefs.current.get(key)
      if (video) {
        stopVideoInstant(video, previewTimesRef.current.get(key) ?? 0)
      }
      setHoveredKey((prev) => (prev === key ? null : prev))
    },
    [stopVideoInstant],
  )

  const handleReelClick = useCallback(
    (index: number, e: MouseEvent<HTMLButtonElement>) => {
      const reel = reels[index]
      if (!reel || !reel.videoSrc || reelErrorIds[reel.id]) return
      const key = `reel-${index}`
      const sourceRect = e.currentTarget.getBoundingClientRect()
      const video = videoRefs.current.get(key)
      const startTime =
        video && !video.paused && hoveredKey === key ? video.currentTime : 0

      const playableItems: FocusVideoItem[] = []
      let initialIndex = 0
      reels.forEach((r, i) => {
        if (!r.videoSrc || reelErrorIds[r.id]) return
        if (i === index) initialIndex = playableItems.length
        playableItems.push({ ...r, aspect: '9/16', cardKey: `reel-${i}` })
      })
      if (playableItems.length === 0) return

      stopAllHoverPlayback()
      onFocusVideo({
        cardKey: key,
        sourceRect,
        startTime,
        items: playableItems,
        initialIndex,
      })
    },
    [hoveredKey, onFocusVideo, reelErrorIds, reels, stopAllHoverPlayback],
  )

  const handleLandscapeClick = useCallback(
    (index: number, e: MouseEvent<HTMLButtonElement>) => {
      const item = landscapeVideos[index]
      if (!item || !item.videoSrc || landscapeErrorIds[item.id]) return
      const key = `landscape-${index}`
      const sourceRect = e.currentTarget.getBoundingClientRect()
      const video = videoRefs.current.get(key)
      const startTime =
        video && !video.paused && hoveredKey === key ? video.currentTime : 0

      const playableItems: FocusVideoItem[] = []
      let initialIndex = 0
      landscapeVideos.forEach((v, i) => {
        if (!v.videoSrc || landscapeErrorIds[v.id]) return
        if (i === index) initialIndex = playableItems.length
        playableItems.push({ ...v, aspect: '16/9', cardKey: `landscape-${i}` })
      })
      if (playableItems.length === 0) return

      stopAllHoverPlayback()
      onFocusVideo({
        cardKey: key,
        sourceRect,
        startTime,
        items: playableItems,
        initialIndex,
      })
    },
    [
      hoveredKey,
      landscapeErrorIds,
      landscapeVideos,
      onFocusVideo,
      stopAllHoverPlayback,
    ],
  )

  const anyReelHovered =
    group === 'reels' && Boolean(hoveredKey?.startsWith('reel-'))
  const anyLandscapeHovered =
    group === 'landscape' && Boolean(hoveredKey?.startsWith('landscape-'))

  return (
    <main
      ref={stageRef}
      data-reel-hovered={anyReelHovered ? 'true' : undefined}
      className="relative isolate h-full w-full overflow-hidden bg-[var(--bg-cinema)]"
    >
      <AnimatePresence mode="wait">
        {/* ================= GROUP A: REELS (scenes 0, 1, 2) ================= */}
        {group === 'reels' && (
          <motion.section
            key="reels"
            aria-label="Selected reels"
            className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden px-8 xl:px-14"
          >
            {/* Left Editorial Copy */}
            <motion.div
              exit={{
                x: '-10vw',
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              className="pointer-events-none absolute top-1/2 left-[max(5rem,6vw)] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-left will-change-transform select-none xl:left-[8vw]"
            >
              <motion.div
                initial={false}
                animate={{
                  x: scene >= 1 ? 0 : -48,
                  opacity: scene >= 1 ? 1 : 0,
                }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="will-change-transform"
              >
                <h1
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-4xl leading-[0.98] font-normal tracking-[-0.015em] text-[var(--ink-primary)] xl:text-[3.4rem]"
                >
                  {content.scrollytelling.leftTitle}
                </h1>
                <p className="mt-3 max-w-[26ch] text-sm leading-relaxed tracking-[0.01em] text-[var(--ink-secondary)] xl:text-[15px]">
                  {content.scrollytelling.leftSubtitle}
                </p>
              </motion.div>
            </motion.div>

            {/* Center 3 Reels */}
            <motion.div
              exit={{
                y: '-14vh',
                scale: 0.9,
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              className="relative z-10 will-change-transform"
            >
              <motion.div
                initial={false}
                animate={{ scale: scene === 0 ? 1 : 0.9 }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="will-change-transform"
              >
                <div
                  ref={anchorRefs.reels}
                  style={{ perspective: '1400px' }}
                  className="flex items-center justify-center gap-5 xl:gap-7"
                >
                  {reels.map((reel, index) => {
                    const key = `reel-${index}`
                    const isFocusedSource = focusedCardKey === key
                    const isHovered = hoveredKey === key && !isFocusedSource
                    const isDimmed = anyReelHovered && !isHovered
                    const hasError = Boolean(reelErrorIds[reel.id])
                    const effectiveSrc = withPreviewFragment(
                      reel.videoSrc,
                      PREVIEW_TIME,
                    )
                    const previewTime = parsePreviewTime(effectiveSrc)
                    const shouldZoom = isHovered && !reducedMotion

                    return (
                      <motion.div
                        key={reel.id}
                        data-focus-slot={key}
                        initial={{ y: '110vh', rotateX: 68 }}
                        animate={{ y: 0, rotateX: 0 }}
                        transition={{
                          y: {
                            duration: isInitialReelsLoad ? 1.35 : 0.65,
                            delay: index * 0.12,
                            ease: CINEMA_EASE,
                          },
                          rotateX: {
                            duration: isInitialReelsLoad ? 1.35 : 0.65,
                            delay: index * 0.12,
                            ease: CINEMA_EASE,
                          },
                        }}
                        style={{ transformOrigin: 'center bottom' }}
                        className={`relative shrink-0 will-change-transform ${
                          isHovered ? 'z-10' : 'z-0'
                        }`}
                      >
                        <div
                          onMouseEnter={() =>
                            !hasError && handleVideoMouseEnter(key)
                          }
                          onMouseLeave={() => handleVideoMouseLeave(key)}
                          style={{
                            transform: shouldZoom
                              ? 'scale(1.06) translateZ(0)'
                              : 'scale(1) translateZ(0)',
                            opacity: isDimmed ? 0.72 : 1,
                            transition:
                              'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease',
                            willChange: 'transform',
                          }}
                          className="relative"
                        >
                          <button
                            type="button"
                            data-focus-card-key={key}
                            onClick={(e) => handleReelClick(index, e)}
                            aria-label={`Play ${reel.title}`}
                            style={isFocusedSource ? { opacity: 0 } : undefined}
                            className="group relative block aspect-[9/16] w-[min(21.4vh,15.5vw)] cursor-pointer overflow-hidden rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-panel)] text-left shadow-[var(--media-shadow)] transition-colors duration-300 hover:border-[var(--hairline-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)] lg:w-[min(23.6vh,15.5vw)] xl:w-[min(25.9vh,15.5vw)]"
                          >
                            {!hasError ? (
                              <video
                                ref={registerVideo(key, previewTime)}
                                src={effectiveSrc}
                                poster={reel.poster || undefined}
                                muted
                                loop
                                playsInline
                                preload="auto"
                                onLoadedData={(e) => {
                                  if (
                                    previewTime > 0 &&
                                    hoveredKey !== key &&
                                    e.currentTarget.currentTime <
                                      previewTime - 0.1
                                  ) {
                                    e.currentTarget.currentTime = previewTime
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
                              <div className="flex h-full w-full items-center justify-center bg-[var(--surface-panel)]">
                                <Play className="h-5 w-5 text-[var(--ink-secondary)]" />
                              </div>
                            )}
                          </button>

                          {!hasError && (
                            <HoverAudioToggle
                              isVisible={isHovered}
                              isMuted={isActuallyMuted || !soundEnabled}
                              onToggle={handleToggleAudio(key)}
                            />
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </motion.div>
            </motion.div>

            {/* Right Editorial Copy */}
            <motion.div
              data-beam-anchor="right-copy-wrap"
              exit={{
                x: '10vw',
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              className="pointer-events-none absolute top-1/2 right-[6vw] z-20 max-w-[min(21vw,340px)] -translate-y-1/2 text-right will-change-transform select-none xl:right-[8vw]"
            >
              <motion.div
                initial={false}
                animate={{
                  x: scene >= 1 ? 0 : 48,
                  opacity: scene >= 1 ? 1 : 0,
                }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="will-change-transform"
              >
                <p
                  data-beam-anchor="right-copy"
                  className="ml-auto max-w-[18ch] text-xl leading-[1.3] font-light tracking-[-0.01em] text-[var(--ink-primary)]/92 xl:text-2xl"
                >
                  {content.scrollytelling.rightCopy}
                </p>
              </motion.div>
            </motion.div>

            {/* ContactRow beneath reels (scene === 2) */}
            <motion.div
              exit={{
                y: 36,
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              className={`absolute bottom-[8vh] left-1/2 z-20 w-full max-w-2xl -translate-x-1/2 px-6 will-change-transform xl:bottom-[10vh] ${
                scene === 2 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <motion.div
                initial={false}
                animate={{
                  y: scene === 2 ? 0 : 36,
                  opacity: scene === 2 ? 1 : 0,
                }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="will-change-transform"
              >
                <ContactRow
                  contact={content.contact}
                  selectedPackage={selectedPackage}
                  interactive={scene === 2}
                />
              </motion.div>
            </motion.div>

            {/* Discreet bottom scroll hint (scene === 0) */}
            <motion.div
              initial={false}
              animate={{ opacity: scene === 0 ? 1 : 0 }}
              exit={{
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              transition={{ duration: 0.35, ease: CINEMA_EASE }}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 will-change-transform"
            >
              <span className="font-mono text-[10px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase">
                Scroll
              </span>
              <span className="h-6 w-px bg-gradient-to-b from-[var(--ink-primary)]/45 to-transparent" />
            </motion.div>
          </motion.section>
        )}

        {/* ================= GROUP B: 16:9 LANDSCAPE (scenes 3, 4) ================= */}
        {group === 'landscape' && (
          <motion.section
            key="landscape"
            aria-label="16:9 landscape showcase"
            exit={{
              opacity: 0,
              scale: 0.94,
              transition: { duration: 0.24, ease: CINEMA_EASE },
            }}
            style={{ perspective: '1400px' }}
            className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden px-6 will-change-transform"
          >
            {/* Center Typography — DaVinci Resolve / Professional work */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{
                opacity: scene === 4 ? 1 : 0,
                scale: scene === 4 ? 1 : 0.94,
              }}
              transition={{ duration: 0.42, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center will-change-transform select-none"
            >
              <h2 className="max-w-[12ch] text-[clamp(1.65rem,2.6vw,2.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                {content.landscapeShowcase.centerTitle}
              </h2>
              <p className="mt-3 font-mono text-[clamp(0.65rem,0.8vw,0.8rem)] tracking-[0.24em] text-[var(--ink-secondary)] uppercase">
                {content.landscapeShowcase.centerSubtitle}
              </p>
            </motion.div>

            {/* Dual 16:9 Slots */}
            <div
              ref={anchorRefs.landscape}
              className="relative z-20 flex items-center justify-center gap-5 xl:gap-7"
            >
              {landscapeVideos.map((item, index) => {
                const isLeft = index === 0
                const key = `landscape-${index}`
                const isFocusedSource = focusedCardKey === key
                const hasVideo =
                  Boolean(item.videoSrc) && !landscapeErrorIds[item.id]
                const isHovered = hasVideo && hoveredKey === key && !isFocusedSource
                const isDimmed = anyLandscapeHovered && !isHovered
                const effectiveSrc = hasVideo
                  ? withPreviewFragment(item.videoSrc, 0.1)
                  : ''
                const previewTime = hasVideo
                  ? parsePreviewTime(effectiveSrc)
                  : 0
                const shouldZoom = isHovered && !reducedMotion

                return (
                  <motion.div
                    key={item.id}
                    data-focus-slot={key}
                    initial={{
                      x: isLeft ? '-10vw' : '10vw',
                      y: '10vh',
                      scale: 0.92,
                      opacity: 0,
                      rotateY: 0,
                    }}
                    animate={
                      scene === 4
                        ? {
                            x: isLeft ? '-6vw' : '6vw',
                            y: '0vh',
                            scale: 0.72,
                            opacity: 1,
                            rotateY: isLeft ? 14 : -14,
                          }
                        : {
                            x: '0vw',
                            y: '0vh',
                            scale: 1,
                            opacity: 1,
                            rotateY: 0,
                          }
                    }
                    transition={{ duration: 0.42, ease: CINEMA_EASE }}
                    style={{ transformOrigin: 'center center' }}
                    className={`relative w-[42vw] max-w-[660px] shrink-0 will-change-transform ${
                      isHovered ? 'z-10' : 'z-0'
                    }`}
                  >
                    <div
                      onMouseEnter={() => {
                        if (hasVideo) handleVideoMouseEnter(key)
                      }}
                      onMouseLeave={() => {
                        if (hasVideo) handleVideoMouseLeave(key)
                      }}
                      style={
                        hasVideo
                          ? {
                              transform: shouldZoom
                                ? 'scale(1.06) translateZ(0)'
                                : 'scale(1) translateZ(0)',
                              opacity: isDimmed ? 0.72 : 1,
                              transition:
                                'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease',
                              willChange: 'transform',
                            }
                          : undefined
                      }
                      className="relative"
                    >
                      <button
                        type="button"
                        data-focus-card-key={key}
                        onClick={(e) => handleLandscapeClick(index, e)}
                        aria-label={`Open ${item.title}`}
                        style={isFocusedSource ? { opacity: 0 } : undefined}
                        className={`group relative block aspect-video w-full overflow-hidden rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-panel)] text-left shadow-[var(--media-shadow)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-cinema)] ${
                          hasVideo
                            ? 'cursor-pointer hover:border-[var(--hairline-strong)]'
                            : 'cursor-default'
                        }`}
                      >
                        {hasVideo ? (
                          <video
                            ref={registerVideo(key, previewTime)}
                            src={effectiveSrc}
                            poster={item.poster || undefined}
                            muted
                            loop
                            playsInline
                            preload="auto"
                            onLoadedData={(e) => {
                              if (
                                previewTime > 0 &&
                                hoveredKey !== key &&
                                e.currentTarget.currentTime <
                                  previewTime - 0.05
                              ) {
                                e.currentTarget.currentTime = previewTime
                              }
                            }}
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
                              <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--ink-secondary)] uppercase tabular-nums">
                                16:9 • SLOT {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="h-px w-8 bg-[var(--hairline-strong)]" />
                            </div>

                            <div className="flex flex-col items-center justify-center gap-2 text-center">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline-strong)] text-[var(--ink-secondary)] transition-colors duration-200 group-hover:border-[var(--ink-primary)] group-hover:text-[var(--ink-primary)]">
                                <Play className="ml-0.5 h-4 w-4" />
                              </span>
                            </div>

                            <div className="flex items-end justify-between gap-4 border-t border-[var(--hairline)] pt-3.5">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium tracking-tight text-[var(--ink-primary)]">
                                  {item.title}
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-secondary)] uppercase">
                                  {item.category}
                                </p>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-secondary)] uppercase">
                                Ready
                              </span>
                            </div>
                          </div>
                        )}
                      </button>

                      {hasVideo && (
                        <HoverAudioToggle
                          isVisible={isHovered}
                          isMuted={isActuallyMuted || !soundEnabled}
                          onToggle={handleToggleAudio(key)}
                        />
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.section>
        )}

        {/* ================= GROUP C: ABOUT ME (scene 5) ================= */}
        {group === 'about' && (
          <motion.section
            key="about"
            aria-label="About Me"
            className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden px-12 xl:px-24"
          >
            <div
              ref={anchorRefs.about}
              className="mx-auto grid w-full max-w-[1280px] grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] items-center gap-16 xl:gap-24"
            >
              <motion.div
                initial={{ x: '-8vw', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{
                  x: '-14vw',
                  opacity: 0,
                  transition: { duration: 0.24, ease: CINEMA_EASE },
                }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="will-change-transform"
              >
                <span className="block font-mono text-[11px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase">
                  {content.about.title}
                </span>
                <h2 className="mt-7 max-w-[17ch] text-[clamp(2.1rem,3.6vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                  {content.about.headline}
                </h2>
              </motion.div>

              <motion.div
                initial={{ x: '8vw', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{
                  x: '14vw',
                  opacity: 0,
                  transition: { duration: 0.24, ease: CINEMA_EASE },
                }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="flex flex-col justify-between gap-9 border-l border-[var(--hairline)] pl-12 will-change-transform"
              >
                <p className="max-w-[50ch] text-sm leading-[1.8] text-[var(--ink-secondary)] xl:text-[15px]">
                  {content.about.bio}
                </p>

                <ul className="space-y-3.5">
                  {content.about.highlights.map((item) => (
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

                <div className="space-y-2.5">
                  {content.about.software.map((sw) => (
                    <div
                      key={sw.name}
                      className="flex items-baseline justify-between gap-4 py-1"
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
                      <p className="text-right text-xs text-[var(--ink-secondary)]">
                        {sw.role}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.section>
        )}

        {/* ================= GROUP D: COLLABORATIONS (scene 6) ================= */}
        {group === 'clients' && (
          <motion.section
            key="clients"
            aria-label="Collaborations"
            className="relative z-10 flex h-full w-full flex-col items-center justify-center overflow-hidden px-6"
          >
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -12,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              transition={{ duration: 0.42, ease: CINEMA_EASE }}
              className="mb-12 font-mono text-[11px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase will-change-transform"
            >
              {content.collaborations.sectionTitle}
            </motion.span>

            <div
              ref={anchorRefs.clients}
              className="flex max-w-4xl flex-col items-center justify-center gap-12 sm:flex-row sm:gap-20 xl:gap-28"
            >
              {visibleCollabs.map((collab, index) => {
                const isLeft = index % 2 === 0
                return (
                  <motion.div
                    key={collab.id}
                    initial={{ x: isLeft ? '-18vw' : '18vw', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{
                      x: isLeft ? '-22vw' : '22vw',
                      opacity: 0,
                      transition: { duration: 0.24, ease: CINEMA_EASE },
                    }}
                    transition={{ duration: 0.42, ease: CINEMA_EASE }}
                    className="flex flex-col items-center text-center will-change-transform"
                  >
                    <div className="flex h-24 items-center justify-center px-4 sm:h-28">
                      <img
                        src={collab.logoSrc}
                        alt={collab.name}
                        loading="eager"
                        decoding="async"
                        className={`max-h-20 w-auto max-w-[240px] object-contain sm:max-h-24 ${
                          collab.logoSrc.includes('andreabonetti')
                            ? 'logo-auto-invert'
                            : ''
                        }`}
                      />
                    </div>
                    <p className="mt-5 text-base font-medium tracking-tight text-[var(--ink-primary)]">
                      {collab.name}
                    </p>
                    {collab.role && (
                      <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {collab.role}
                      </p>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.section>
        )}

        {/* ================= GROUP E: PACKAGES (scene 7) ================= */}
        {group === 'packages' && (
          <motion.section
            key="packages"
            aria-label="Packages"
            exit={{
              y: -28,
              opacity: 0,
              transition: { duration: 0.24, ease: CINEMA_EASE },
            }}
            className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden px-6 lg:px-8 will-change-transform"
          >
            <div className="mx-auto w-full max-w-[1440px]">
              <motion.div
                initial={{ y: 44, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
                className="mb-8 flex items-end justify-between border-b border-[var(--hairline)] pb-4 will-change-transform"
              >
                <h2 className="text-[clamp(1.5rem,2.4vw,2.25rem)] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                  Packages
                </h2>
                <span className="font-mono text-[11px] tracking-[0.22em] text-[var(--ink-secondary)] uppercase">
                  Post-Production • Custom Quotes
                </span>
              </motion.div>

              <div
                ref={anchorRefs.packages}
                className="grid grid-cols-3 border-b border-[var(--hairline)]"
              >
                {content.packages.map((pkg, index) => {
                  const { num, label } = splitPackageName(pkg.name, index)
                  const isSelected = selectedPackage === pkg.name
                  const whatsappHref = buildWhatsappHref(
                    content.contact.whatsappUrl,
                    label,
                  )

                  return (
                    <motion.article
                      key={pkg.id}
                      initial={{ y: 44, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        duration: 0.42,
                        delay: index * 0.06,
                        ease: CINEMA_EASE,
                      }}
                      className={`flex flex-col justify-between bg-[var(--bg-cinema)] py-7 pr-6 transition-colors duration-200 will-change-transform lg:py-8 xl:py-10 ${
                        index > 0
                          ? 'border-l border-[var(--hairline)] pl-6 xl:pl-8'
                          : 'xl:pr-8'
                      } ${isSelected ? 'bg-[var(--surface-panel)]' : ''}`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--ink-secondary)] tabular-nums">
                            {num}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--ink-secondary)] uppercase">
                            {pkg.price}
                          </span>
                        </div>

                        <h3 className="mt-4 text-[clamp(1.15rem,1.45vw,1.5rem)] font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                          {label}
                        </h3>
                        <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] xl:text-sm">
                          {pkg.subtitle}
                        </p>

                        <ul className="mt-6 space-y-2.5 border-t border-[var(--hairline)] pt-5">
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
                      </div>

                      <div className="mt-8 flex items-center gap-2.5">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[4px] border border-[var(--wa-border)] bg-[var(--surface-elevated)] px-4 text-[11px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--wa-fill)] hover:bg-[var(--wa-fill)] hover:text-[var(--wa-hover-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wa-fill)]"
                        >
                          <span>Inquire on WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>

                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={
                            isSelected ? `Deselect ${label}` : `Select ${label}`
                          }
                          onClick={() => onSelectPackage(pkg.name)}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] border px-3 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                            isSelected
                              ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-cinema)]'
                              : 'border-[var(--hairline-strong)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]'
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
            </div>
          </motion.section>
        )}

        {/* ================= GROUP F: CONTACTS + FOOTER (scene 8) ================= */}
        {group === 'contacts' && (
          <motion.section
            key="contacts"
            aria-label="Contacts"
            className="relative z-10 flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 sm:px-8"
          >
            <motion.div
              ref={anchorRefs.contacts}
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{
                y: 28,
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              transition={{ duration: 0.42, ease: CINEMA_EASE }}
              className="mx-auto flex max-w-3xl flex-col items-center text-center will-change-transform"
            >
              <span className="font-mono text-[11px] tracking-[0.26em] text-[var(--ink-secondary)] uppercase">
                Contacts
              </span>
              <h2 className="mt-4 text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
                Let&apos;s work together
              </h2>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                Available for short-form reels, YouTube long-form, events, and
                commercial post-production.
              </p>
              <ContactRow
                contact={content.contact}
                selectedPackage={selectedPackage}
                className="mt-9 w-full"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: 0.24, ease: CINEMA_EASE },
              }}
              transition={{ duration: 0.42, ease: CINEMA_EASE }}
              className="absolute inset-x-0 bottom-0"
            >
              <Footer
                contact={content.contact}
                selectedPackage={selectedPackage}
              />
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      <LightBeamTrail
        scene={scene}
        stageRef={stageRef}
        anchorElements={anchorElements}
      />
    </main>
  )
}
