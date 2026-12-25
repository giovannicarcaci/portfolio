import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion'
import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CINEMA_EASE } from '../lib/motion'

export type BeamAnchorKey =
  | 'reels'
  | 'landscape'
  | 'about'
  | 'clients'
  | 'packages'
  | 'contacts'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface StageSize {
  w: number
  h: number
}

type Point = [number, number]

interface SegmentSpec {
  id: 'topReels' | 'exitLeft'
  standaloneD: string
  prefixD: string
}

interface Span {
  start: number
  len: number
}

interface MasterPathData {
  d: string
  prefixDs: string[]
  topReelsSeg: SegmentSpec
  exitLeftSeg: SegmentSpec
  end: { x: number; y: number }
}

interface PathMetrics {
  totalLen: number
  stopLengths: number[]
  topReelsSpan: Span
  exitLeftSpan: Span
}

interface LightBeamTrailProps {
  scene: number
  stageRef: RefObject<HTMLElement | null>
  anchorElements: Partial<Record<BeamAnchorKey, HTMLElement | null>>
}

const TIP_LEN = 55
const BEAM_DURATION = 0.92
const CAM_DURATION = 0.9
const STOP_COUNT = 9

function getBandIndex(scene: number): number {
  if (scene <= 2) return 0
  if (scene <= 4) return 1
  if (scene === 5) return 2
  if (scene === 6) return 3
  if (scene === 7) return 4
  return 5
}

function getGroup(scene: number): BeamAnchorKey {
  if (scene <= 2) return 'reels'
  if (scene <= 4) return 'landscape'
  if (scene === 5) return 'about'
  if (scene === 6) return 'clients'
  if (scene === 7) return 'packages'
  return 'contacts'
}

function r1(n: number): number {
  return Math.round(n * 10) / 10
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function fallbackRect(key: BeamAnchorKey, size: StageSize): Rect {
  const { w, h } = size
  switch (key) {
    case 'reels': {
      const reelW =
        w >= 1280
          ? Math.min(h * 0.259, w * 0.155)
          : Math.min(h * 0.236, w * 0.155)
      const gap = w >= 1280 ? 28 : 20
      const rw = reelW * 3 + gap * 2
      const rh = reelW * (16 / 9)
      return { x: (w - rw) / 2, y: (h - rh) / 2, w: rw, h: rh }
    }
    case 'landscape': {
      const slotW = Math.min(w * 0.42, 660)
      const gap = w >= 1280 ? 28 : 20
      const lw = slotW * 2 + gap
      const lh = slotW * (9 / 16)
      return { x: (w - lw) / 2, y: (h - lh) / 2, w: lw, h: lh }
    }
    case 'about': {
      const pad = w >= 1280 ? 192 : 96
      const aw = Math.min(w - pad, 1280)
      const ah = Math.min(h * 0.52, 420)
      return { x: (w - aw) / 2, y: (h - ah) / 2, w: aw, h: ah }
    }
    case 'clients': {
      const cw = Math.min(w * 0.62, 896)
      const ch = 168
      return { x: (w - cw) / 2, y: (h - ch) / 2 + 12, w: cw, h: ch }
    }
    case 'packages': {
      const pw = Math.min(w - 64, 1440)
      const ph = Math.min(h * 0.56, 440)
      return { x: (w - pw) / 2, y: (h - ph) / 2 + 28, w: pw, h: ph }
    }
    case 'contacts': {
      const kw = Math.min(w * 0.58, 768)
      const kh = 236
      return { x: (w - kw) / 2, y: (h - kh) / 2, w: kw, h: kh }
    }
  }
}

function catmullRomToCubicSegments(
  points: Point[],
  tension = 0.5,
): string[] {
  const n = points.length
  if (n < 2) return []

  const factor = tension / 3
  const segments: string[] = []

  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? points[i + 1]

    const cp1x = p1[0] + (p2[0] - p0[0]) * factor
    const cp1y = p1[1] + (p2[1] - p0[1]) * factor
    const cp2x = p2[0] - (p3[0] - p1[0]) * factor
    const cp2y = p2[1] - (p3[1] - p1[1]) * factor

    segments.push(
      `C ${r1(cp1x)} ${r1(cp1y)}, ${r1(cp2x)} ${r1(cp2y)}, ${r1(p2[0])} ${r1(p2[1])}`,
    )
  }

  return segments
}

function buildMasterPath(
  size: StageSize,
  rects: Partial<Record<BeamAnchorKey, Rect>>,
  rightCopyLeft: number | null,
): MasterPathData {
  const { w, h } = size

  const reels = rects.reels ?? fallbackRect('reels', size)
  const land = rects.landscape ?? fallbackRect('landscape', size)
  const about = rects.about ?? fallbackRect('about', size)
  const clients = rects.clients ?? fallbackRect('clients', size)
  const pkg = rects.packages ?? fallbackRect('packages', size)
  const contacts = rects.contacts ?? fallbackRect('contacts', size)

  // --- Band 0: 3 Reels (scene 0..2), y: 0..H ---
  const rx0 = reels.x
  const rx1 = reels.x + reels.w
  const ry0 = reels.y
  const ry1 = reels.y + reels.h
  const rw = reels.w
  const rh = reels.h

  // Right arc strictly clears "Reels, Long-Form..."
  const rightLoopX = Math.max(
    rx1 + 6,
    Math.min(rx1 + 42, rightCopyLeft !== null ? rightCopyLeft - 26 : rx1 + 38),
  )

  // Clean lower-left exit left of ContactRow / WhatsApp
  const exit0X = r1(Math.max(w * 0.14, rx0 - 48))

  // --- Band 1: Dual 16:9 (scene 3) & DaVinci Resolve (scene 4), y: H..2H ---
  const gap16 = w >= 1280 ? 28 : 20
  const slotW = (land.w - gap16) / 2
  const lcx = land.x + land.w / 2
  const lcy = land.y + land.h / 2

  // Exact visual geometry of Slot 02 in scene 4 (x: +6vw, scale: 0.72)
  const s2W = slotW * 0.72
  const s2H = slotW * (9 / 16) * 0.72
  const s2CenterX = lcx + (gap16 + slotW) / 2 + w * 0.06
  const s2Left = s2CenterX - s2W / 2
  const s2Bot = lcy + s2H / 2

  // --- Band 2: About Me (scene 5), y: 2H..3H ---
  const aboutRailX = r1(Math.max(24, about.x - 20))
  const ay0 = about.y
  const ay1 = about.y + about.h
  const j12X = r1(aboutRailX + 56)
  const j12Y = r1(h * 2)

  // --- Band 3: Collaborations (scene 6), y: 3H..4H ---
  const cx0 = clients.x
  const cx1 = clients.x + clients.w
  const cLogoY = clients.y + clients.h * 0.4
  const j23X = r1(Math.max(aboutRailX + 96, cx0 - 92))
  const j23Y = r1(h * 3)

  // --- Band 4: Packages (scene 7), y: 4H..5H ---
  const px0 = pkg.x
  const px1 = pkg.x + pkg.w
  const pyTop = Math.max(28, pkg.y - 16)
  const pyBot = Math.min(h - 32, pkg.y + pkg.h + 26)
  const pLeftEdge = Math.max(12, px0 - 16)
  const pLeadSpan = Math.min(220, pkg.w * 0.24)
  const pVertPad = Math.min(160, (pyBot - pyTop) * 0.32)
  const j34X = r1(Math.min(px1 - 68, w - 92))
  const j34Y = r1(h * 4)

  // --- Band 5: Contacts (scene 8), y: 5H..6H ---
  const km = contacts.x + contacts.w / 2
  const halfClose = Math.min(108, Math.max(72, contacts.w * 0.16))
  const kCloseY = contacts.y + contacts.h - 62
  const j45X = r1(Math.max(68, contacts.x - 44))
  const j45Y = r1(h * 5)
  const endX = r1(km + halfClose)
  const endY = r1(h * 5 + kCloseY)

  // Single C1-continuous Catmull-Rom waypoint chain across Bands 0..5
  const points: Point[] = [
    // === BAND 0: 3 Reels (P0..P10) ===
    // P0 (0): soft diagonal entry far top-left (clear of "Giovanni Carcaci")
    [Math.max(40, rx0 - 180), -32],
    // P1 (1): sweeping concave descent toward reel 1 top-left
    [rx0 - 58, ry0 - 10],
    // P2 (2): z-20 — grazes top-left corner above skyline
    [rx0 + 8, ry0 + 18],
    // P3 (3): z-20 — taut rising diagonal across the 3 reels
    [rx0 + rw * 0.52, ry0 - 10],
    // P4 (4): z-20 -> z-0 — exits high on the right
    [rx1 - 8, ry0 - 26],
    // P5 (5): z-0 — wide continuous right arc (zero vertical wall)
    [rightLoopX, ry0 + 38],
    // P6 (6): z-0 — re-enters smoothly behind reel 3
    [rx1 - 16, ry0 + rh * 0.44],
    // P7 (7): z-0 — long diagonal sweep behind the 3 reels
    [rx0 + rw * 0.25, ry1 - 55],
    // P8 (8, stop 0): z-0 -> z-20 — emerges down-left continuing diagonal
    [rx0 - 24, ry1 - 12],
    // P9 (9, stop 1): z-20 — wide arc clear left of WhatsApp
    [Math.max(w * 0.14, rx0 - 96), ry1 + 84],
    // P10 (10, stop 2): z-20 — soft exit into Band 1 at y = H
    [exit0X, h],

    // === BAND 1: Single clean diagonal behind "DaVinci Resolve" -> Slot 02 ===
    [lcx - 150, h + lcy - 78],
    [lcx, h + lcy], // stop 3
    [s2Left + 8, h + Math.min(s2Bot - 40, lcy + 78)],
    [s2Left + Math.min(s2W * 0.18, 72), h + s2Bot + 6],
    [s2Left - 52, h + Math.min(h - 130, s2Bot + 74)], // stop 4
    [j12X, j12Y],

    // === BAND 2: About Me — clean vertical rail with wide ~54px entry/exit ===
    [aboutRailX + 4, h * 2 + ay0 + 54],
    [aboutRailX, h * 2 + ay0 + 110],
    [aboutRailX, h * 2 + ay1 - 110],
    [aboutRailX + 4, h * 2 + ay1 - 54],
    [aboutRailX + 56, h * 2 + ay1 + 38], // stop 5
    [j23X, j23Y],

    // === BAND 3: Collaborations ===
    [cx0 - 28, h * 3 + cLogoY],
    [cx1 + 32, h * 3 + cLogoY + 2],
    [Math.min(w - 56, cx1 + 88), h * 3 + cLogoY + 116], // stop 6
    [j34X, j34Y],

    // === BAND 4: Packages — wide 74px corners, damped rail approach ===
    [px1 - 44, h * 4 + pyTop],
    [Math.min(px1 - 120, px0 + pLeadSpan), h * 4 + pyTop],
    [px0 + 74, h * 4 + pyTop],
    [pLeftEdge, h * 4 + pyTop + 74],
    [pLeftEdge, h * 4 + pyTop + pVertPad],
    [pLeftEdge, h * 4 + pyBot - pVertPad],
    [pLeftEdge, h * 4 + pyBot - 74],
    [px0 + 74, h * 4 + pyBot],
    [px0 + pLeadSpan, h * 4 + pyBot],
    [px0 + pkg.w * 0.34, h * 4 + pyBot], // stop 7
    [j45X, j45Y],

    // === BAND 5: Contacts ===
    [j45X, h * 5 + Math.max(contacts.y, kCloseY - 130)],
    [km - halfClose - 32, endY - 6],
    [km - halfClose + 16, endY],
    [endX, endY], // stop 8
  ]

  const stopByPointIndex = new Map<number, number>([
    [8, 0],
    [9, 1],
    [10, 2],
    [12, 3],
    [15, 4],
    [21, 5],
    [25, 6],
    [36, 7],
    [points.length - 1, 8],
  ])

  const segs = catmullRomToCubicSegments(points, 0.5)
  const origin = `M ${r1(points[0][0])} ${r1(points[0][1])}`
  let masterD = origin
  const prefixDs: string[] = new Array(STOP_COUNT).fill(origin)

  for (let i = 0; i < segs.length; i++) {
    masterD += ` ${segs[i]}`
    const stopIdx = stopByPointIndex.get(i + 1)
    if (stopIdx !== undefined) {
      prefixDs[stopIdx] = masterD
    }
  }

  const sliceSeg = (
    id: SegmentSpec['id'],
    startIdx: number,
    endIdx: number,
  ): SegmentSpec => {
    const prefixD =
      startIdx === 0
        ? origin
        : `${origin} ${segs.slice(0, startIdx).join(' ')}`
    const standaloneD = `M ${r1(points[startIdx][0])} ${r1(points[startIdx][1])} ${segs.slice(startIdx, endIdx).join(' ')}`
    return { id, standaloneD, prefixD }
  }

  return {
    d: masterD,
    prefixDs,
    topReelsSeg: sliceSeg('topReels', 1, 4), // P1 -> P4 (z-20)
    exitLeftSeg: sliceSeg('exitLeft', 8, 10), // P8 -> P10 (z-20)
    end: { x: endX, y: endY },
  }
}

function measurePathMetrics(master: MasterPathData): PathMetrics {
  const fallback: PathMetrics = {
    totalLen: 5400,
    stopLengths: [1080, 1220, 1380, 1920, 2450, 3150, 3850, 4700, 5400],
    topReelsSpan: { start: 260, len: 700 },
    exitLeftSpan: { start: 1000, len: 380 },
  }

  if (typeof document === 'undefined') return fallback

  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  probe.setAttribute('d', master.d)
  const totalLen = probe.getTotalLength()
  if (!Number.isFinite(totalLen) || totalLen <= 0) return fallback

  let prev = 0
  const stopLengths = master.prefixDs.map((pd, i) => {
    if (i === STOP_COUNT - 1) return totalLen
    probe.setAttribute('d', pd)
    const len = clamp(probe.getTotalLength(), prev, totalLen)
    prev = len
    return len
  })

  const spanFor = (seg: SegmentSpec): Span => {
    probe.setAttribute('d', seg.prefixD)
    const start = clamp(probe.getTotalLength(), 0, totalLen)
    probe.setAttribute('d', seg.standaloneD)
    const len = Math.max(1, probe.getTotalLength())
    return { start, len }
  }

  return {
    totalLen,
    stopLengths,
    topReelsSpan: spanFor(master.topReelsSeg),
    exitLeftSpan: spanFor(master.exitLeftSeg),
  }
}

interface ForegroundSegmentProps {
  d: string
  span: Span
  beamHeadPx: MotionValue<number>
  reducedMotion: boolean | null
}

function ForegroundSegment({
  d,
  span,
  beamHeadPx,
  reducedMotion,
}: ForegroundSegmentProps) {
  const safeLen = Math.max(1, span.len)

  const dashOffset = useTransform(beamHeadPx, (px) => {
    const localProgress = clamp((px - span.start) / safeLen, 0, 1)
    return safeLen * (1 - localProgress)
  })
  const segOpacity = useTransform(beamHeadPx, (px) =>
    px > span.start ? 1 : 0,
  )
  const tipOffset = useTransform(beamHeadPx, (px) => TIP_LEN - (px - span.start))
  const tipOpacity = useTransform(beamHeadPx, (px) =>
    px > span.start + 1 && px < span.start + safeLen - 1 ? 1 : 0,
  )

  const dashFull = `${safeLen} ${safeLen}`
  const dashTip = `${TIP_LEN} ${safeLen}`

  if (reducedMotion) {
    return (
      <>
        <path
          d={d}
          fill="none"
          stroke="var(--beam-glow)"
          strokeWidth={12}
          opacity={0.18}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke="var(--beam-glow)"
          strokeWidth={6}
          opacity={0.34}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke="var(--beam-core)"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )
  }

  return (
    <motion.g style={{ opacity: segOpacity }}>
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-glow)"
        strokeWidth={12}
        opacity={0.18}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: dashFull, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-glow)"
        strokeWidth={6}
        opacity={0.34}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: dashFull, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-core)"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: dashFull, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="#FDE68A"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: dashTip,
          strokeDashoffset: tipOffset,
          opacity: tipOpacity,
        }}
      />
    </motion.g>
  )
}

export function LightBeamTrail({
  scene,
  stageRef,
  anchorElements,
}: LightBeamTrailProps) {
  const reducedMotion = useReducedMotion()
  const [size, setSize] = useState<StageSize>({ w: 1440, h: 900 })
  const [rects, setRects] = useState<Partial<Record<BeamAnchorKey, Rect>>>({})
  const [rightCopyLeft, setRightCopyLeft] = useState<number | null>(null)
  const rectsCacheRef = useRef<Partial<Record<BeamAnchorKey, Rect>>>({})
  const rightCopyCacheRef = useRef<number | null>(null)
  const sizeRef = useRef<StageSize>({ w: 1440, h: 900 })

  const group = getGroup(scene)
  const bandIndex = getBandIndex(scene)
  const activeAnchor = anchorElements[group] ?? null

  const measure = useCallback(() => {
    const stageEl = stageRef.current
    if (!stageEl) return
    const stageBox = stageEl.getBoundingClientRect()
    if (stageBox.width <= 0 || stageBox.height <= 0) return

    const resized =
      Math.abs(sizeRef.current.w - stageBox.width) >= 2 ||
      Math.abs(sizeRef.current.h - stageBox.height) >= 2

    if (resized) {
      sizeRef.current = { w: stageBox.width, h: stageBox.height }
      rectsCacheRef.current = {}
      rightCopyCacheRef.current = null
      setSize(sizeRef.current)
      setRightCopyLeft(null)
    }

    if (group === 'reels') {
      const wrapEl = stageEl.querySelector(
        '[data-beam-anchor="right-copy-wrap"]',
      ) as HTMLElement | null
      const copyEl = stageEl.querySelector(
        '[data-beam-anchor="right-copy"]',
      ) as HTMLElement | null
      if (wrapEl && copyEl) {
        const wrapBox = wrapEl.getBoundingClientRect()
        const measuredLeft = wrapBox.right - stageBox.left - copyEl.offsetWidth
        if (
          measuredLeft > 0 &&
          (rightCopyCacheRef.current === null ||
            Math.abs(rightCopyCacheRef.current - measuredLeft) >= 1)
        ) {
          rightCopyCacheRef.current = measuredLeft
          setRightCopyLeft(measuredLeft)
        }
      }
    }

    if (!activeAnchor) {
      if (resized) setRects({})
      return
    }

    const box = activeAnchor.getBoundingClientRect()
    const w = activeAnchor.offsetWidth > 0 ? activeAnchor.offsetWidth : box.width
    const h = activeAnchor.offsetHeight > 0 ? activeAnchor.offsetHeight : box.height
    const useLayoutOrigin =
      group === 'contacts' && activeAnchor.offsetParent !== null
    const nextRect: Rect = useLayoutOrigin
      ? { x: activeAnchor.offsetLeft, y: activeAnchor.offsetTop, w, h }
      : {
          x: box.left - stageBox.left + box.width / 2 - w / 2,
          y: box.top - stageBox.top + box.height / 2 - h / 2,
          w,
          h,
        }

    if (nextRect.w <= 0 || nextRect.h <= 0) return

    const prev = rectsCacheRef.current[group]
    if (
      !resized &&
      prev &&
      Math.abs(prev.x - nextRect.x) < 1 &&
      Math.abs(prev.y - nextRect.y) < 1 &&
      Math.abs(prev.w - nextRect.w) < 1 &&
      Math.abs(prev.h - nextRect.h) < 1
    ) {
      return
    }

    rectsCacheRef.current = { ...rectsCacheRef.current, [group]: nextRect }
    setRects(rectsCacheRef.current)
  }, [activeAnchor, group, stageRef])

  // Measure only on mount, when entering a new scene group, and on rAF-debounced window resize
  useEffect(() => {
    measure()

    let rafId = 0
    const onResize = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        rafId = 0
        measure()
      })
    }

    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [measure])

  const master = useMemo(
    () => buildMasterPath(size, rects, rightCopyLeft),
    [size, rects, rightCopyLeft],
  )
  const metrics = useMemo(() => measurePathMetrics(master), [master])

  const camY = useMotionValue(-bandIndex * size.h)
  const beamHeadPx = useMotionValue(0)
  const camTransform = useTransform(camY, (v) => `translate3d(0, ${v}px, 0)`)

  const safeTotal = Math.max(1, metrics.totalLen)
  const drawOffset = useTransform(beamHeadPx, (px) =>
    Math.max(0, safeTotal - px),
  )
  const tipOffset = useTransform(beamHeadPx, (px) => TIP_LEN - px)
  const tipOpacity = useTransform(beamHeadPx, (px) => (px > 2 ? 1 : 0))
  const endDotOpacity = useTransform(beamHeadPx, (px) =>
    clamp((px - (safeTotal - 90)) / 90, 0, 1),
  )

  const dashFull = `${safeTotal} ${safeTotal}`
  const dashTip = `${TIP_LEN} ${safeTotal}`

  const camAnimRef = useRef<ReturnType<typeof animate> | null>(null)
  const headAnimRef = useRef<ReturnType<typeof animate> | null>(null)
  const hasMountedRef = useRef(false)

  const clampedScene = clamp(scene, 0, STOP_COUNT - 1)
  const targetHeadPx = metrics.stopLengths[clampedScene] ?? metrics.totalLen
  const targetCamY = -bandIndex * size.h

  useEffect(() => {
    camAnimRef.current?.stop()
    headAnimRef.current?.stop()

    if (reducedMotion) {
      camY.set(targetCamY)
      beamHeadPx.set(targetHeadPx)
      hasMountedRef.current = true
      return
    }

    if (hasMountedRef.current) {
      camAnimRef.current = animate(camY, targetCamY, {
        duration: CAM_DURATION,
        ease: CINEMA_EASE,
      })
    } else {
      camY.set(targetCamY)
    }

    headAnimRef.current = animate(beamHeadPx, targetHeadPx, {
      duration: hasMountedRef.current ? BEAM_DURATION : 1.0,
      ease: CINEMA_EASE,
    })

    hasMountedRef.current = true

    return () => {
      camAnimRef.current?.stop()
      headAnimRef.current?.stop()
    }
  }, [beamHeadPx, camY, reducedMotion, targetCamY, targetHeadPx])

  const showFrontLayer = bandIndex === 0

  return (
    <>
      {/* z-0 Back Layer — viewport-sized SVG, zero filters, zero masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
      >
        <svg
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          className="block h-full w-full"
        >
          <motion.g
            style={{ transform: camTransform }}
            className="will-change-transform"
          >
            {reducedMotion ? (
              <>
                <path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-glow)"
                  strokeWidth={12}
                  opacity={0.18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-glow)"
                  strokeWidth={6}
                  opacity={0.34}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-core)"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={master.end.x}
                  cy={master.end.y}
                  r={4}
                  fill="var(--beam-tip)"
                />
              </>
            ) : (
              <>
                <motion.path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-glow)"
                  strokeWidth={12}
                  opacity={0.18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: dashFull,
                    strokeDashoffset: drawOffset,
                  }}
                />
                <motion.path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-glow)"
                  strokeWidth={6}
                  opacity={0.34}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: dashFull,
                    strokeDashoffset: drawOffset,
                  }}
                />
                <motion.path
                  d={master.d}
                  fill="none"
                  stroke="var(--beam-core)"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: dashFull,
                    strokeDashoffset: drawOffset,
                  }}
                />
                <motion.path
                  d={master.d}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: dashTip,
                    strokeDashoffset: tipOffset,
                    opacity: tipOpacity,
                  }}
                />
                <motion.g style={{ opacity: endDotOpacity }}>
                  <circle
                    cx={master.end.x}
                    cy={master.end.y}
                    r={8}
                    fill="var(--beam-glow)"
                    opacity={0.32}
                  />
                  <circle
                    cx={master.end.x}
                    cy={master.end.y}
                    r={3.8}
                    fill="var(--beam-core)"
                  />
                  <circle
                    cx={master.end.x}
                    cy={master.end.y}
                    r={1.6}
                    fill="#FDE68A"
                  />
                </motion.g>
              </>
            )}
          </motion.g>
        </svg>
      </div>

      {/* z-20 Front Layer — mounted ONLY on Band 0 (scene 0..2), only 2 mini-segments */}
      {showFrontLayer && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 hidden overflow-hidden lg:block"
        >
          <svg
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="block h-full w-full"
          >
            <motion.g
              style={{ transform: camTransform }}
              className="will-change-transform"
            >
              <ForegroundSegment
                d={master.topReelsSeg.standaloneD}
                span={metrics.topReelsSpan}
                beamHeadPx={beamHeadPx}
                reducedMotion={reducedMotion}
              />
              <ForegroundSegment
                d={master.exitLeftSeg.standaloneD}
                span={metrics.exitLeftSpan}
                beamHeadPx={beamHeadPx}
                reducedMotion={reducedMotion}
              />
            </motion.g>
          </svg>
        </div>
      )}
    </>
  )
}
