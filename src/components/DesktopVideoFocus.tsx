import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import type { ReelItem } from '../data/content'
import { CINEMA_EASE } from '../lib/motion'

export interface FocusVideoItem extends ReelItem {
  aspect: '9/16' | '16/9'
  cardKey: string
}

export interface FocusedVideoPayload {
  cardKey: string
  sourceRect: DOMRect
  startTime: number
  items: FocusVideoItem[]
  initialIndex: number
}

interface DesktopVideoFocusProps {
  payload: FocusedVideoPayload | null
  onCloseComplete: () => void
  onActiveKeyChange?: (cardKey: string) => void
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const INFO_CLOSE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
const OPEN_VIDEO_MS = 520
const OPEN_SHADOW_MS = 520
const OPEN_BACKDROP_MS = 480
const OPEN_INFO_MS = 560
const OPEN_INFO_DELAY_MS = 170
const OPEN_CHROME_MS = 280
const OPEN_CHROME_DELAY_MS = 220

const CLOSE_DURATION = 460
const CLOSE_SHADOW_MS = 440
const CLOSE_INFO_MS = 190
const CLOSE_CHROME_MS = 140
const CLOSE_FALLBACK_FADE_MS = 320
const CLOSE_SAFETY_BUFFER_MS = 60
const REDUCED_MS = 180

const CARD_RADIUS_PX = 4
const FOCUS_RADIUS_PX = 6

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function rectToTransform(fromRect: DOMRect, baseRect: DOMRect): string {
  const dx =
    fromRect.left + fromRect.width / 2 - (baseRect.left + baseRect.width / 2)
  const dy =
    fromRect.top + fromRect.height / 2 - (baseRect.top + baseRect.height / 2)
  const sx = baseRect.width > 0 ? fromRect.width / baseRect.width : 1
  const sy = baseRect.height > 0 ? fromRect.height / baseRect.height : 1
  return `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`
}

function readOpacity(el: HTMLElement | null): number {
  if (!el) return 1
  const parsed = Number.parseFloat(window.getComputedStyle(el).opacity)
  return Number.isFinite(parsed) ? parsed : 1
}

function computeFocusLayout(vw: number, vh: number, isReel: boolean) {
  const padX = vw >= 1280 ? 64 : 40
  const gap = vw >= 1280 ? 56 : 40
  const infoW = Math.min(340, Math.max(260, vw * 0.25))
  const availW = Math.max(260, vw - padX * 2 - gap - infoW)

  let videoW: number
  let videoH: number
  if (isReel) {
    const ratio = 9 / 16
    videoH = Math.min(Math.min(vh * 0.82, 760), availW / ratio)
    videoW = videoH * ratio
  } else {
    const ratio = 16 / 9
    const maxW = Math.min(840, availW)
    const maxH = Math.min(vh * 0.72, 620)
    videoW = Math.min(maxW, maxH * ratio)
    videoH = videoW / ratio
  }

  return {
    gap,
    infoW,
    videoW,
    videoH,
    rowW: videoW + gap + infoW,
  }
}

function DesktopVideoFocusInner({
  payload,
  onCloseComplete,
  onActiveKeyChange,
}: {
  payload: FocusedVideoPayload
  onCloseComplete: () => void
  onActiveKeyChange?: (cardKey: string) => void
}) {
  const reducedMotion = Boolean(useReducedMotion())
  const [activeIndex, setActiveIndex] = useState(payload.initialIndex)
  const [switchDir, setSwitchDir] = useState<1 | -1>(1)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoHovered, setIsVideoHovered] = useState(false)
  const [isScrubbing, setIsScrubbing] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))

  const backdropRef = useRef<HTMLDivElement | null>(null)
  const shadowRef = useRef<HTMLDivElement | null>(null)
  const videoBoxRef = useRef<HTMLDivElement | null>(null)
  const infoInnerRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const controlsRevealRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const scrubberRef = useRef<HTMLDivElement | null>(null)

  const activeAnimsRef = useRef<Animation[]>([])
  const isClosingRef = useRef(false)
  const closeTimerRef = useRef<number | null>(null)
  const unmountedRef = useRef(false)
  const mutedPrefRef = useRef(false)
  const appliedStartTimeRef = useRef(false)
  const hasSwitchedRef = useRef(false)
  const reducedMotionRef = useRef(reducedMotion)
  const openerRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined'
      ? (document.activeElement as HTMLElement | null)
      : null,
  )

  const activeItem = payload.items[activeIndex] ?? payload.items[0]
  const activeKeyRef = useRef(activeItem.cardKey)
  const isReel = activeItem.aspect === '9/16'
  const hasMultiple = payload.items.length > 1

  const layout = useMemo(
    () => computeFocusLayout(viewport.vw, viewport.vh, isReel),
    [viewport.vw, viewport.vh, isReel],
  )

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    activeKeyRef.current = activeItem.cardKey
    onActiveKeyChange?.(activeItem.cardKey)
  }, [activeItem.cardKey, onActiveKeyChange])

  useEffect(() => {
    mutedPrefRef.current = isMuted
  }, [isMuted])

  const cancelActiveAnims = useCallback(() => {
    for (const anim of activeAnimsRef.current) {
      try {
        anim.cancel()
      } catch {
        // Ignore already-cancelled animations
      }
    }
    activeAnimsRef.current = []
  }, [])

  // Track viewport size for exact pixel video/info layout
  useEffect(() => {
    const onResize = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Focus management and unmount cleanup
  useEffect(() => {
    unmountedRef.current = false
    const opener = openerRef.current
    closeBtnRef.current?.focus({ preventScroll: true })
    return () => {
      unmountedRef.current = true
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      cancelActiveAnims()
      if (opener && typeof opener.focus === 'function' && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [cancelActiveAnims])

  // Synchronous FLIP open animation via Web Animations API before first paint
  useLayoutEffect(() => {
    const videoBoxEl = videoBoxRef.current
    const shadowEl = shadowRef.current
    const backdropEl = backdropRef.current
    const infoInnerEl = infoInnerRef.current
    const closeBtnEl = closeBtnRef.current
    const controlsRevealEl = controlsRevealRef.current
    if (
      !videoBoxEl ||
      !shadowEl ||
      !backdropEl ||
      !infoInnerEl ||
      !closeBtnEl ||
      !controlsRevealEl
    ) {
      return
    }

    cancelActiveAnims()
    const anims: Animation[] = []

    if (reducedMotionRef.current) {
      const fadeOpts: KeyframeAnimationOptions = {
        duration: REDUCED_MS,
        easing: EASE,
        fill: 'both',
      }
      anims.push(
        backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
        shadowEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
        videoBoxEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
        infoInnerEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
        closeBtnEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
        controlsRevealEl.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts),
      )
      activeAnimsRef.current = anims
      return () => {
        cancelActiveAnims()
      }
    }

    const baseRect = videoBoxEl.getBoundingClientRect()
    const startTransform = rectToTransform(payload.sourceRect, baseRect)
    const sx = baseRect.width > 0 ? payload.sourceRect.width / baseRect.width : 1
    const sy =
      baseRect.height > 0 ? payload.sourceRect.height / baseRect.height : 1
    const avgScale = Math.max((sx + sy) / 2, 0.05)
    const startRadius = `${(CARD_RADIUS_PX / avgScale).toFixed(2)}px`

    anims.push(
      videoBoxEl.animate(
        [
          { transform: startTransform, borderRadius: startRadius },
          {
            transform: 'translate3d(0, 0, 0) scale(1, 1)',
            borderRadius: `${FOCUS_RADIUS_PX}px`,
          },
        ],
        { duration: OPEN_VIDEO_MS, easing: EASE, fill: 'both' },
      ),
      shadowEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_SHADOW_MS,
        easing: EASE,
        fill: 'both',
      }),
      backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_BACKDROP_MS,
        easing: EASE,
        fill: 'both',
      }),
      infoInnerEl.animate(
        [
          { transform: 'translate3d(-102%, 0, 0)', opacity: 0 },
          { transform: 'translate3d(0, 0, 0)', opacity: 1 },
        ],
        {
          duration: OPEN_INFO_MS,
          delay: OPEN_INFO_DELAY_MS,
          easing: EASE,
          fill: 'both',
        },
      ),
      closeBtnEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_CHROME_MS,
        delay: OPEN_CHROME_DELAY_MS,
        easing: EASE,
        fill: 'both',
      }),
      controlsRevealEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_CHROME_MS,
        delay: OPEN_CHROME_DELAY_MS,
        easing: EASE,
        fill: 'both',
      }),
    )

    activeAnimsRef.current = anims
    return () => {
      cancelActiveAnims()
    }
  }, [cancelActiveAnims, payload.sourceRect])

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true

    const video = videoRef.current
    if (video) {
      video.pause()
      video.muted = true
    }

    const videoBoxEl = videoBoxRef.current
    const shadowEl = shadowRef.current
    const backdropEl = backdropRef.current
    const infoInnerEl = infoInnerRef.current
    const closeBtnEl = closeBtnRef.current
    const controlsRevealEl = controlsRevealRef.current

    if (
      !videoBoxEl ||
      !shadowEl ||
      !backdropEl ||
      !infoInnerEl ||
      !closeBtnEl ||
      !controlsRevealEl
    ) {
      onCloseComplete()
      return
    }

    let finished = false
    const finish = () => {
      if (finished || unmountedRef.current) return
      finished = true
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      onCloseComplete()
    }

    // Read live visual state BEFORE cancelling opening animations
    const liveVideoRect = videoBoxEl.getBoundingClientRect()
    const liveVideoRadius =
      window.getComputedStyle(videoBoxEl).borderRadius || `${FOCUS_RADIUS_PX}px`
    const liveBackdropOpacity = readOpacity(backdropEl)
    const liveShadowOpacity = readOpacity(shadowEl)
    const liveInfoOpacity = readOpacity(infoInnerEl)
    const liveInfoTransform = window.getComputedStyle(infoInnerEl).transform
    const liveCloseBtnOpacity = readOpacity(closeBtnEl)
    const liveControlsOpacity = readOpacity(controlsRevealEl)
    const liveVideoOpacity = readOpacity(videoBoxEl)

    cancelActiveAnims()

    const anims: Animation[] = []

    if (reducedMotionRef.current) {
      const fadeOpts: KeyframeAnimationOptions = {
        duration: REDUCED_MS,
        easing: EASE,
        fill: 'forwards',
      }
      const videoCloseAnim = videoBoxEl.animate(
        [{ opacity: liveVideoOpacity }, { opacity: 0 }],
        fadeOpts,
      )
      anims.push(
        videoCloseAnim,
        shadowEl.animate(
          [{ opacity: liveShadowOpacity }, { opacity: 0 }],
          fadeOpts,
        ),
        backdropEl.animate(
          [{ opacity: liveBackdropOpacity }, { opacity: 0 }],
          fadeOpts,
        ),
        infoInnerEl.animate(
          [{ opacity: liveInfoOpacity }, { opacity: 0 }],
          fadeOpts,
        ),
        closeBtnEl.animate(
          [{ opacity: liveCloseBtnOpacity }, { opacity: 0 }],
          fadeOpts,
        ),
        controlsRevealEl.animate(
          [{ opacity: liveControlsOpacity }, { opacity: 0 }],
          fadeOpts,
        ),
      )
      activeAnimsRef.current = anims
      videoCloseAnim.finished.then(finish).catch(() => {})
      closeTimerRef.current = window.setTimeout(
        finish,
        REDUCED_MS + CLOSE_SAFETY_BUFFER_MS,
      )
      return
    }

    const baseRect = videoBoxEl.getBoundingClientRect()
    const startTransform = rectToTransform(liveVideoRect, baseRect)

    const slotEl = document.querySelector<HTMLElement>(
      `[data-focus-slot="${activeKeyRef.current}"]`,
    )
    const destRect = slotEl ? slotEl.getBoundingClientRect() : null
    const isSlotVisible = Boolean(
      destRect &&
        destRect.width > 0 &&
        destRect.height > 0 &&
        destRect.bottom > 0 &&
        destRect.right > 0 &&
        destRect.top < window.innerHeight &&
        destRect.left < window.innerWidth,
    )

    const chromeOpts: KeyframeAnimationOptions = {
      duration: CLOSE_CHROME_MS,
      easing: EASE,
      fill: 'forwards',
    }
    anims.push(
      closeBtnEl.animate(
        [{ opacity: liveCloseBtnOpacity }, { opacity: 0 }],
        chromeOpts,
      ),
      controlsRevealEl.animate(
        [{ opacity: liveControlsOpacity }, { opacity: 0 }],
        chromeOpts,
      ),
      infoInnerEl.animate(
        [
          {
            transform:
              liveInfoTransform && liveInfoTransform !== 'none'
                ? liveInfoTransform
                : 'translate3d(0, 0, 0)',
            opacity: liveInfoOpacity,
          },
          { transform: 'translate3d(-102%, 0, 0)', opacity: 0 },
        ],
        {
          duration: CLOSE_INFO_MS,
          easing: INFO_CLOSE_EASE,
          fill: 'forwards',
        },
      ),
    )

    let videoCloseAnim: Animation
    let fallbackMs: number

    if (isSlotVisible && destRect) {
      const endTransform = rectToTransform(destRect, baseRect)
      const destSx =
        baseRect.width > 0 ? destRect.width / baseRect.width : 1
      const destSy =
        baseRect.height > 0 ? destRect.height / baseRect.height : 1
      const endAvgScale = Math.max((destSx + destSy) / 2, 0.05)
      const endRadius = `${(CARD_RADIUS_PX / endAvgScale).toFixed(2)}px`

      videoCloseAnim = videoBoxEl.animate(
        [
          { transform: startTransform, borderRadius: liveVideoRadius, opacity: 1 },
          { transform: endTransform, borderRadius: endRadius, opacity: 1 },
        ],
        { duration: CLOSE_DURATION, easing: EASE, fill: 'forwards' },
      )
      anims.push(
        videoCloseAnim,
        shadowEl.animate([{ opacity: liveShadowOpacity }, { opacity: 0 }], {
          duration: CLOSE_SHADOW_MS,
          easing: EASE,
          fill: 'forwards',
        }),
        backdropEl.animate(
          [{ opacity: liveBackdropOpacity }, { opacity: 0 }],
          {
            duration: CLOSE_DURATION,
            easing: EASE,
            fill: 'forwards',
          },
        ),
      )
      fallbackMs = CLOSE_DURATION + CLOSE_SAFETY_BUFFER_MS
    } else {
      videoCloseAnim = videoBoxEl.animate(
        [
          { transform: startTransform, opacity: 1 },
          { transform: 'translate3d(0, 0, 0) scale(0.92)', opacity: 0 },
        ],
        { duration: CLOSE_FALLBACK_FADE_MS, easing: EASE, fill: 'forwards' },
      )
      anims.push(
        videoCloseAnim,
        shadowEl.animate([{ opacity: liveShadowOpacity }, { opacity: 0 }], {
          duration: CLOSE_FALLBACK_FADE_MS,
          easing: EASE,
          fill: 'forwards',
        }),
        backdropEl.animate(
          [{ opacity: liveBackdropOpacity }, { opacity: 0 }],
          {
            duration: CLOSE_FALLBACK_FADE_MS,
            easing: EASE,
            fill: 'forwards',
          },
        ),
      )
      fallbackMs = CLOSE_FALLBACK_FADE_MS + CLOSE_SAFETY_BUFFER_MS
    }

    activeAnimsRef.current = anims
    videoCloseAnim.finished.then(finish).catch(() => {})
    closeTimerRef.current = window.setTimeout(finish, fallbackMs)
  }, [cancelActiveAnims, onCloseComplete])

  // Start playback whenever active video changes (light crossfade on Prev/Next)
  useEffect(() => {
    const video = videoRef.current
    if (!video || isClosingRef.current) return

    let fadeAnim: Animation | null = null
    if (hasSwitchedRef.current && !reducedMotionRef.current) {
      fadeAnim = video.animate([{ opacity: 0.35 }, { opacity: 1 }], {
        duration: 220,
        easing: EASE,
      })
    }

    const desiredStart =
      !appliedStartTimeRef.current && activeIndex === payload.initialIndex
        ? payload.startTime
        : 0
    appliedStartTimeRef.current = true

    setCurrentTime(desiredStart)
    setDuration(Number.isFinite(video.duration) ? video.duration : 0)

    const seekStart = () => {
      if (desiredStart > 0) {
        try {
          video.currentTime = desiredStart
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }
    }

    if (video.readyState >= 1) {
      seekStart()
    } else {
      video.addEventListener('loadedmetadata', seekStart, { once: true })
    }

    video.volume = 1
    video.muted = mutedPrefRef.current

    const playPromise = video.play()
    if (playPromise) {
      playPromise
        .then(() => {
          if (isClosingRef.current) {
            video.pause()
            video.muted = true
            return
          }
          setIsPlaying(true)
        })
        .catch(() => {
          if (isClosingRef.current) return
          video.muted = true
          mutedPrefRef.current = true
          setIsMuted(true)
          video
            .play()
            .then(() => {
              if (!isClosingRef.current) setIsPlaying(true)
            })
            .catch(() => {
              if (!isClosingRef.current) setIsPlaying(false)
            })
        })
    }

    return () => {
      video.removeEventListener('loadedmetadata', seekStart)
      if (fadeAnim) {
        try {
          fadeAnim.cancel()
        } catch {
          // Ignore cancellation errors
        }
      }
    }
  }, [activeIndex, payload.initialIndex, payload.startTime])

  // Pause immediately when tab goes to background
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && videoRef.current) {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video || isClosingRef.current) return
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video || isClosingRef.current) return
    const nextMuted = !video.muted
    video.muted = nextMuted
    if (!nextMuted) {
      video.volume = 1
    }
    mutedPrefRef.current = nextMuted
    setIsMuted(nextMuted)
  }, [])

  const goPrev = useCallback(() => {
    if (!hasMultiple || isClosingRef.current) return
    hasSwitchedRef.current = true
    setSwitchDir(-1)
    setActiveIndex(
      (prev) => (prev - 1 + payload.items.length) % payload.items.length,
    )
  }, [hasMultiple, payload.items.length])

  const goNext = useCallback(() => {
    if (!hasMultiple || isClosingRef.current) return
    hasSwitchedRef.current = true
    setSwitchDir(1)
    setActiveIndex((prev) => (prev + 1) % payload.items.length)
  }, [hasMultiple, payload.items.length])

  // Keyboard shortcuts (Esc, ArrowLeft, ArrowRight, Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        triggerClose()
        return
      }
      if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault()
        goPrev()
        return
      }
      if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault()
        goNext()
        return
      }
      if (e.code === 'Space' || e.key === ' ') {
        const target = e.target as HTMLElement | null
        if (target?.closest('button, a')) return
        e.preventDefault()
        togglePlay()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, hasMultiple, togglePlay, triggerClose])

  // Scrubber pointer drag
  const seekFromClientX = useCallback((clientX: number) => {
    const track = scrubberRef.current
    const video = videoRef.current
    if (
      !track ||
      !video ||
      !Number.isFinite(video.duration) ||
      video.duration <= 0
    ) {
      return
    }
    const rect = track.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const nextTime = ratio * video.duration
    video.currentTime = nextTime
    setCurrentTime(nextTime)
  }, [])

  const handleScrubPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.stopPropagation()
      e.currentTarget.setPointerCapture(e.pointerId)
      setIsScrubbing(true)
      seekFromClientX(e.clientX)
    },
    [seekFromClientX],
  )

  const handleScrubPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isScrubbing) return
      e.stopPropagation()
      seekFromClientX(e.clientX)
    },
    [isScrubbing, seekFromClientX],
  )

  const handleScrubPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.stopPropagation()
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      setIsScrubbing(false)
    },
    [],
  )

  const progressPct =
    duration > 0 ? Math.max(0, Math.min(100, (currentTime / duration) * 100)) : 0
  const showControls = isVideoHovered || !isPlaying || isScrubbing

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title}
      className="fixed inset-0 z-[70] flex items-center justify-center"
    >
      {/* Static blur backdrop — WAAPI opacity-only animation */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={triggerClose}
        style={{
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          backgroundColor: 'rgba(244, 241, 234, 0.72)',
        }}
        className="fixed inset-0 z-0 will-change-[opacity]"
      />

      {/* Minimal circular Close button (top-right corner) */}
      <button
        ref={closeBtnRef}
        type="button"
        onClick={triggerClose}
        aria-label="Close video focus"
        className="fixed top-6 right-6 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/45 text-[var(--ink-primary)] backdrop-blur-md hover:bg-white/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] xl:top-8 xl:right-8"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Fixed-width centered block: [videoBox + infoRail] never shifts video center */}
      <div
        style={{ width: layout.rowW, height: layout.videoH }}
        className="pointer-events-none relative z-10 flex shrink-0 items-center"
      >
        {/* Dedicated shadow layer behind video — animate opacity only, never box-shadow */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          style={{
            width: layout.videoW,
            height: layout.videoH,
            borderRadius: FOCUS_RADIUS_PX,
            boxShadow: '0 32px 80px -20px rgba(18, 18, 16, 0.28)',
          }}
          className="pointer-events-none absolute top-0 left-0 z-10 will-change-[opacity]"
        />

        {/* Video frame — exact JS pixel dimensions, WAAPI FLIP transform */}
        <div
          ref={videoBoxRef}
          onMouseEnter={() => setIsVideoHovered(true)}
          onMouseLeave={() => setIsVideoHovered(false)}
          style={{
            width: layout.videoW,
            height: layout.videoH,
            borderRadius: FOCUS_RADIUS_PX,
            transformOrigin: 'center center',
          }}
          className="pointer-events-auto relative z-20 shrink-0 overflow-hidden bg-black will-change-transform"
        >
          <video
            key={activeItem.id}
            ref={videoRef}
            src={activeItem.videoSrc}
            poster={activeItem.poster || undefined}
            loop
            playsInline
            preload="auto"
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) {
                setDuration(e.currentTarget.duration)
              }
            }}
            onTimeUpdate={(e) => {
              if (!isScrubbing) {
                setCurrentTime(e.currentTarget.currentTime)
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full cursor-pointer object-cover"
          />

          {/* WAAPI reveal wrapper for overlay controls */}
          <div ref={controlsRevealRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
            {/* Ultra-thin overlay controls inside video bottom edge */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`bg-gradient-to-t from-black/60 via-black/22 to-transparent px-3.5 pt-9 pb-2.5 transition-opacity duration-200 ease-out ${
                showControls
                  ? 'pointer-events-auto opacity-100'
                  : 'pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100'
              }`}
            >
              {/* Scrubber bar */}
              <div
                ref={scrubberRef}
                role="slider"
                aria-label="Seek video"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                tabIndex={0}
                onPointerDown={handleScrubPointerDown}
                onPointerMove={handleScrubPointerMove}
                onPointerUp={handleScrubPointerUp}
                onPointerCancel={handleScrubPointerUp}
                onKeyDown={(e) => {
                  const video = videoRef.current
                  if (!video) return
                  if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    e.stopPropagation()
                    video.currentTime = Math.min(
                      video.duration || 0,
                      video.currentTime + 2,
                    )
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    e.stopPropagation()
                    video.currentTime = Math.max(0, video.currentTime - 2)
                  }
                }}
                className="group flex h-4 w-full cursor-pointer touch-none items-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
              >
                <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/30 transition-[height] duration-150 group-hover:h-[3px]">
                  <div
                    className="h-full bg-white"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Minimal control row */}
              <div className="mt-0.5 flex items-center justify-between text-white/95">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      togglePlay()
                    }}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                  >
                    {isPlaying ? (
                      <Pause
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ) : (
                      <Play
                        className="ml-0.5 h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  <span className="font-mono text-[10px] tracking-[0.06em] text-white/90 tabular-nums select-none">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleMute()
                  }}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  aria-pressed={!isMuted}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Info rail (z-10) clipped flush against the video's exact right edge */}
        <div
          style={{ width: layout.gap + layout.infoW }}
          className="pointer-events-none relative z-10 flex shrink-0 items-center overflow-hidden py-10"
        >
          <div
            ref={infoInnerRef}
            style={{ width: layout.gap + layout.infoW, paddingLeft: layout.gap }}
            className="pointer-events-auto box-border text-left will-change-transform"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeItem.id}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: switchDir * 14 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: switchDir * -12 }
                }
                transition={{
                  duration: reducedMotion ? 0.14 : 0.22,
                  ease: CINEMA_EASE,
                }}
              >
                {/* Eyebrow: category */}
                {activeItem.category && (
                  <div className="font-mono text-[11px] tracking-[0.2em] text-[var(--ink-muted)] uppercase">
                    {activeItem.category}
                  </div>
                )}

                {/* Display serif title */}
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-3 text-[clamp(2rem,2.9vw,2.75rem)] leading-[1.03] font-normal tracking-[-0.015em] text-[var(--ink-primary)]"
                >
                  {activeItem.title}
                </h2>

                {/* Editorial description */}
                {activeItem.description && (
                  <p className="mt-4 max-w-[340px] text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
                    {activeItem.description}
                  </p>
                )}

                {/* Minimal software metadata */}
                {activeItem.software.length > 0 && (
                  <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-[var(--ink-muted)] uppercase">
                    {activeItem.software.join('  ·  ')}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Minimal group navigation arrows */}
            {hasMultiple && (
              <div className="mt-8 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous video"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-black/6 hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next video"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-black/6 hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function DesktopVideoFocus({
  payload,
  onCloseComplete,
  onActiveKeyChange,
}: DesktopVideoFocusProps) {
  if (typeof document === 'undefined' || !payload) return null
  return createPortal(
    <DesktopVideoFocusInner
      key={`${payload.cardKey}-${payload.initialIndex}`}
      payload={payload}
      onCloseComplete={onCloseComplete}
      onActiveKeyChange={onActiveKeyChange}
    />,
    document.body,
  )
}
