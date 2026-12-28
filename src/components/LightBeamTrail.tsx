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

interface Point2D {
  x: number
  y: number
}

interface CubicSegment {
  d: string
  p0: Point2D
  c1: Point2D
  c2: Point2D
  p1: Point2D
  len: number
  cumLen: number
}

interface SmoothPathResult {
  d: string
  segments: CubicSegment[]
  cumLengths: number[]
  totalLen: number
}

interface SegmentSpec {
  id: 'topReels'
  standaloneD: string
  prefixD: string
}

interface MasterPathData {
  d: string
  topReelsSeg: SegmentSpec
  totalLen: number
  topLen: number
  stopLengths: number[]
  cumLengths: number[]
  end: Point2D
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
const BEZIER_STEPS = 24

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

function cubicBezierLength(
  p0: Point2D,
  c1: Point2D,
  c2: Point2D,
  p1: Point2D,
  steps = BEZIER_STEPS,
): number {
  let len = 0
  let px = p0.x
  let py = p0.y
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const mt = 1 - t
    const mt2 = mt * mt
    const t2 = t * t
    const x =
      mt2 * mt * p0.x + 3 * mt2 * t * c1.x + 3 * mt * t2 * c2.x + t2 * t * p1.x
    const y =
      mt2 * mt * p0.y + 3 * mt2 * t * c1.y + 3 * mt * t2 * c2.y + t2 * t * p1.y
    len += Math.hypot(x - px, y - py)
    px = x
    py = y
  }
  return len
}

function buildSmoothSegments(points: Point2D[]): CubicSegment[] {
  const n = points.length
  if (n < 2) return []

  const pStart: Point2D = {
    x: 2 * points[0].x - points[1].x,
    y: 2 * points[0].y - points[1].y,
  }
  const pEnd: Point2D = {
    x: 2 * points[n - 1].x - points[n - 2].x,
    y: 2 * points[n - 1].y - points[n - 2].y,
  }
  const ext: Point2D[] = [pStart, ...points, pEnd]
  const segments: CubicSegment[] = []
  let cumLen = 0

  for (let i = 0; i < n - 1; i++) {
    const p0 = ext[i]
    const p1 = ext[i + 1]
    const p2 = ext[i + 2]
    const p3 = ext[i + 3]

    const t0 = 0
    const t1 = t0 + Math.max(Math.hypot(p1.x - p0.x, p1.y - p0.y), 1e-3) ** 0.5
    const t2 = t1 + Math.max(Math.hypot(p2.x - p1.x, p2.y - p1.y), 1e-3) ** 0.5
    const t3 = t2 + Math.max(Math.hypot(p3.x - p2.x, p3.y - p2.y), 1e-3) ** 0.5

    const m1x =
      (t2 - t1) *
      ((p1.x - p0.x) / (t1 - t0) -
        (p2.x - p0.x) / (t2 - t0) +
        (p2.x - p1.x) / (t2 - t1))
    const m1y =
      (t2 - t1) *
      ((p1.y - p0.y) / (t1 - t0) -
        (p2.y - p0.y) / (t2 - t0) +
        (p2.y - p1.y) / (t2 - t1))
    const m2x =
      (t2 - t1) *
      ((p2.x - p1.x) / (t2 - t1) -
        (p3.x - p1.x) / (t3 - t1) +
        (p3.x - p2.x) / (t3 - t2))
    const m2y =
      (t2 - t1) *
      ((p2.y - p1.y) / (t2 - t1) -
        (p3.y - p1.y) / (t3 - t1) +
        (p3.y - p2.y) / (t3 - t2))

    const c1: Point2D = { x: p1.x + m1x / 3, y: p1.y + m1y / 3 }
    const c2: Point2D = { x: p2.x - m2x / 3, y: p2.y - m2y / 3 }
    const segLen = cubicBezierLength(p1, c1, c2, p2)
    cumLen += segLen

    segments.push({
      d: `C ${r1(c1.x)} ${r1(c1.y)}, ${r1(c2.x)} ${r1(c2.y)}, ${r1(p2.x)} ${r1(p2.y)}`,
      p0: p1,
      c1,
      c2,
      p1: p2,
      len: segLen,
      cumLen,
    })
  }

  return segments
}

export function buildSmoothPath(points: Point2D[]): SmoothPathResult {
  if (points.length === 0) {
    return { d: '', segments: [], cumLengths: [], totalLen: 0 }
  }
  const origin = `M ${r1(points[0].x)} ${r1(points[0].y)}`
  if (points.length === 1) {
    return { d: origin, segments: [], cumLengths: [0], totalLen: 0 }
  }
  const segments = buildSmoothSegments(points)
  const cumLengths = [0, ...segments.map((s) => s.cumLen)]
  const totalLen = cumLengths[cumLengths.length - 1]
  return {
    d: `${origin} ${segments.map((s) => s.d).join(' ')}`,
    segments,
    cumLengths,
    totalLen,
  }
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

  // Guard rail: clamp against rightCopy only if strictly > rx1 + 54
  const safeMaxRight =
    rightCopyLeft !== null && rightCopyLeft > rx1 + 54
      ? rightCopyLeft - 30
      : rx1 + 52
  const loopX = r1(Math.min(rx1 + 40, safeMaxRight))
  const exit0X = r1(clamp(w * 0.185, w * 0.16, w * 0.22))

  // --- Band 1: Dual 16:9 & DaVinci Resolve (scene 3..4), y: H..2H ---
  const lcx = land.x + land.w / 2
  const lcy = land.y + land.h / 2

  // --- Band 2: About Me (scene 5), y: 2H..3H ---
  const aboutRailX = r1(Math.max(24, about.x - 26))
  const ay0 = about.y
  const ay1 = about.y + about.h
  const j12X = r1(clamp(aboutRailX + 52, w * 0.08, w * 0.1))

  // --- Band 3: Collaborations (scene 6), y: 3H..4H ---
  const cx0 = clients.x
  const cx1 = clients.x + clients.w
  const cPassY = clients.y + clients.h * 0.52
  const j23X = r1(Math.max(aboutRailX + 100, cx0 - 110))

  // --- Band 4: Packages (scene 7), y: 4H..5H ---
  const px0 = pkg.x
  const px1 = pkg.x + pkg.w
  const py0 = pkg.y
  const py1 = pkg.y + pkg.h
  const pTopY = r1(Math.max(76, py0 - 20))
  const pLeftX = r1(px0 > 70 ? px0 - 38 : Math.max(12, px0 * 0.48))
  const j34X = r1(Math.min(w - 72, Math.max(px1 - 90, cx1 + 110)))
  const j45X = r1(
    clamp(px0 > 120 ? pLeftX + 16 : w * 0.095, w * 0.09, w * 0.13),
  )

  // --- Band 5: Contacts (scene 8), y: 5H..6H ---
  const kEndX = r1(clamp(w * 0.52, w * 0.5, w * 0.54))
  const kEndY = r1(h * 5 + contacts.y + contacts.h - 62)

  // Unified sparse waypoint chain across Bands 0..5 (single Centripetal Catmull-Rom spline)
  const points: Point2D[] = [
    // === BAND 0: 3 Reels (P0..P8) — 9 waypoints ===
    // P0: ingresso alto a sinistra, fuori viewport (z-20)
    { x: -0.02 * w, y: r1(Math.max(24, ry0 - rh * 0.22)) },
    // P1: taglia il bordo alto del 1° reel solo in parte (z-20)
    { x: r1(rx0 + rw * 0.13), y: r1(ry0 + rh * 0.0) },
    // P2: attraversa davanti al 2° reel nella fascia alta (z-20)
    { x: r1(rx0 + rw * 0.56), y: r1(ry0 + rh * 0.13) },
    // P3: attraversa davanti al 3° reel nella fascia alta di soffitto (z-20)
    { x: r1(rx1 - rw * 0.03), y: r1(ry0 + rh * 0.24) },
    // P4 (stop 0): apice destro esterno — handover z-20 → z-0 (end of topLen)
    { x: loopX, y: r1(ry0 + rh * 0.35) },
    // P5: rientra morbida dietro il 3° reel in z-0
    { x: r1(rx1 - rw * 0.05), y: r1(ry0 + rh * 0.5) },
    // P6: diagonal descent behind reel 3 (z-0)
    { x: rx1 - 76, y: ry0 + rh * 0.58 },
    // P7 (stop 1): emerges softly down-left below reel 1 (z-0)
    { x: rx0 - 12, y: ry1 + 26 },
    // P8 (stop 2): crosses y = H at 0.16..0.22 * W
    { x: exit0X, y: h },

    // === BAND 1: DaVinci Resolve diagonal S-curve (P7..P9) — 3 waypoints ===
    // P7 (stop 3): diagonal center behind "DaVinci Resolve"
    { x: lcx - w * 0.02, y: h + lcy - h * 0.04 },
    // P8: wide lower sweep without elbow under Slot 02
    { x: lcx + w * 0.03, y: h + lcy + h * 0.16 },
    // P9 (stop 4): smooth junction to About Me at y = 2H
    { x: j12X, y: h * 2 },

    // === BAND 2: About Me editorial left bow (P10..P12) — 3 waypoints ===
    { x: aboutRailX + 6, y: h * 2 + ay0 + 30 },
    { x: aboutRailX - 10, y: h * 2 + (ay0 + ay1) / 2 },
    // P12 (stop 5): calm exit beside bottom of About Me
    { x: aboutRailX + 18, y: h * 2 + ay1 - 8 },

    // === BAND 3: Collaborations (P13..P16) — 4 waypoints ===
    { x: j23X, y: h * 3 },
    { x: cx0 + clients.w * 0.14, y: h * 3 + cPassY },
    // P15 (stop 6): single wide arc past Andrea Bonetti (zero squiggle)
    { x: Math.min(w - 58, cx1 + 128), y: h * 3 + cPassY + 26 },
    // P16: clean top-right descent into Packages (away from Contacts pill)
    { x: j34X, y: h * 4 },

    // === BAND 4: Packages (P17..P21) — 5 waypoints ===
    { x: px1 - Math.min(180, pkg.w * 0.14), y: h * 4 + pTopY },
    { x: px0 + pkg.w * 0.5, y: h * 4 + pTopY - 2 },
    { x: px0 + 130, y: h * 4 + pTopY },
    // P20: wide outer left pass beside card 01 (zero tight U-turn)
    { x: pLeftX + 6, y: h * 4 + py0 + (py1 - py0) * 0.36 },
    // P21 (stop 7): straight-diagonal exit at y = 5H
    { x: j45X, y: h * 5 },

    // === BAND 5: Contacts landing ribbon (P22..P24) — 3 waypoints ===
    { x: j45X + (kEndX - j45X) * 0.42, y: kEndY - 82 },
    { x: kEndX - 110, y: kEndY - 12 },
    // P24 (stop 8): final glowing dot centered above buttons
    { x: kEndX, y: kEndY },
  ]

  const stopPointIndices = [4, 7, 8, 9, 11, 14, 17, 23, points.length - 1]

  const smooth = buildSmoothPath(points)
  const origin = `M ${r1(points[0].x)} ${r1(points[0].y)}`

  // Band 0 foreground layer strictly spans P0 -> P4 (upper pass up to right apex)
  const topReelsEnd = 4
  const topReelsSeg: SegmentSpec = {
    id: 'topReels',
    prefixD: origin,
    standaloneD: `${origin} ${smooth.segments
      .slice(0, topReelsEnd)
      .map((s) => s.d)
      .join(' ')}`,
  }

  const totalLen = Math.max(1, smooth.totalLen)
  const topLen = clamp(smooth.cumLengths[topReelsEnd] ?? 1, 1, totalLen)
  const stopLengths = stopPointIndices.map((idx, i) =>
    i === STOP_COUNT - 1
      ? totalLen
      : clamp(smooth.cumLengths[idx] ?? totalLen, 0, totalLen),
  )

  return {
    d: smooth.d,
    topReelsSeg,
    totalLen,
    topLen,
    stopLengths,
    cumLengths: smooth.cumLengths,
    end: { x: kEndX, y: kEndY },
  }
}

interface ForegroundSegmentProps {
  d: string
  topLen: number
  beamHeadPx: MotionValue<number>
  reducedMotion: boolean | null
}

function ForegroundSegment({
  d,
  topLen,
  beamHeadPx,
  reducedMotion,
}: ForegroundSegmentProps) {
  const safeLen = Math.max(1, topLen)

  const dashOffset = useTransform(beamHeadPx, (h) =>
    Math.max(0, safeLen - Math.min(h, safeLen)),
  )
  const tipOffset = useTransform(beamHeadPx, (h) => -(h - TIP_LEN))
  const tipOpacity = useTransform(beamHeadPx, (h) =>
    h > 1 && h <= safeLen + TIP_LEN ? 1 : 0,
  )

  const dashTip = `${TIP_LEN} ${safeLen + 200}`

  if (reducedMotion) {
    return (
      <>
        <path
          d={d}
          fill="none"
          stroke="var(--beam-glow)"
          strokeWidth={14}
          strokeOpacity={0.14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke="var(--beam-glow)"
          strokeWidth={7}
          strokeOpacity={0.28}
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
    <>
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-glow)"
        strokeWidth={14}
        strokeOpacity={0.14}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: safeLen, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-glow)"
        strokeWidth={7}
        strokeOpacity={0.28}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: safeLen, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-core)"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: safeLen, strokeDashoffset: dashOffset }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--beam-tip)"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: dashTip,
          strokeDashoffset: tipOffset,
          opacity: tipOpacity,
        }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="#FEF3C7"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: dashTip,
          strokeDashoffset: tipOffset,
          opacity: tipOpacity,
        }}
      />
    </>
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
      Math.abs(sizeRef.current.w - stageBox.width) > 2 ||
      Math.abs(sizeRef.current.h - stageBox.height) > 2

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

  // Measure on mount, group change, and ResizeObserver (>2px delta only)
  useEffect(() => {
    measure()

    const stageEl = stageRef.current
    if (!stageEl || typeof ResizeObserver === 'undefined') return

    let rafId = 0
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      if (
        Math.abs(sizeRef.current.w - width) <= 2 &&
        Math.abs(sizeRef.current.h - height) <= 2
      ) {
        return
      }
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        rafId = 0
        measure()
      })
    })

    ro.observe(stageEl)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [measure, stageRef])

  const master = useMemo(
    () => buildMasterPath(size, rects, rightCopyLeft),
    [size, rects, rightCopyLeft],
  )

  const camY = useMotionValue(-bandIndex * size.h)
  const beamHeadPx = useMotionValue(0)

  const safeTotal = master.totalLen
  const drawOffset = useTransform(beamHeadPx, (px) =>
    Math.max(0, safeTotal - px),
  )
  const tipOffset = useTransform(beamHeadPx, (px) => -(px - TIP_LEN))
  const tipOpacity = useTransform(beamHeadPx, (px) => (px > 2 ? 1 : 0))
  const endDotOpacity = useTransform(beamHeadPx, (px) =>
    clamp((px - (safeTotal - 90)) / 90, 0, 1),
  )
  const frontVisibility = useTransform(camY, (y) =>
    scene >= 3 || y <= -size.h + 2 ? 'hidden' : 'visible',
  )

  const dashTip = `${TIP_LEN} ${safeTotal + 200}`

  const camAnimRef = useRef<ReturnType<typeof animate> | null>(null)
  const headAnimRef = useRef<ReturnType<typeof animate> | null>(null)
  const hasMountedRef = useRef(false)

  const clampedScene = clamp(scene, 0, STOP_COUNT - 1)
  const targetHeadPx = master.stopLengths[clampedScene] ?? master.totalLen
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

  return (
    <>
      {/* z-0 Back Layer — viewport-sized W x H SVG, stacked plain strokes */}
      <svg
        aria-hidden="true"
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        overflow="hidden"
        className="pointer-events-none fixed inset-0 z-0 hidden h-full w-full lg:block"
      >
        <motion.g style={{ y: camY }}>
          {reducedMotion ? (
            <>
              <path
                d={master.d}
                fill="none"
                stroke="var(--beam-glow)"
                strokeWidth={14}
                strokeOpacity={0.14}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={master.d}
                fill="none"
                stroke="var(--beam-glow)"
                strokeWidth={7}
                strokeOpacity={0.28}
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
                strokeWidth={14}
                strokeOpacity={0.14}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: safeTotal,
                  strokeDashoffset: drawOffset,
                }}
              />
              <motion.path
                d={master.d}
                fill="none"
                stroke="var(--beam-glow)"
                strokeWidth={7}
                strokeOpacity={0.28}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: safeTotal,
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
                  strokeDasharray: safeTotal,
                  strokeDashoffset: drawOffset,
                }}
              />
              <motion.path
                d={master.d}
                fill="none"
                stroke="var(--beam-tip)"
                strokeWidth={3.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: dashTip,
                  strokeDashoffset: tipOffset,
                  opacity: tipOpacity,
                }}
              />
              <motion.path
                d={master.d}
                fill="none"
                stroke="#FEF3C7"
                strokeWidth={1.3}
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
                  fill="#FEF3C7"
                />
              </motion.g>
            </>
          )}
        </motion.g>
      </svg>

      {/* z-20 Front Layer — geometric split of Band 0 (P0..P4), hidden outside Band 0 */}
      <motion.svg
        aria-hidden="true"
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        overflow="hidden"
        className="pointer-events-none fixed inset-0 z-20 hidden h-full w-full opacity-100 transition-opacity duration-[240ms] ease-out [[data-reel-hovered=true]_&]:opacity-25 lg:block"
        style={{ visibility: frontVisibility }}
      >
        <motion.g style={{ y: camY }}>
          <ForegroundSegment
            d={master.topReelsSeg.standaloneD}
            topLen={master.topLen}
            beamHeadPx={beamHeadPx}
            reducedMotion={reducedMotion}
          />
        </motion.g>
      </motion.svg>
    </>
  )
}
