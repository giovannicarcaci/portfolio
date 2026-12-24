import { MotionConfig, motion } from 'framer-motion'
import Lenis from 'lenis'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AboutSection } from './components/AboutSection'
import { ActOneReels } from './components/ActOneReels'
import { ActThreeClientsPackages } from './components/ActThreeClientsPackages'
import { ActTwoLandscape } from './components/ActTwoLandscape'
import { CinemaModal, type CinemaMediaItem } from './components/CinemaModal'
import { ContactRow } from './components/ContactRow'
import { Footer } from './components/Footer'
import { GlassSideNav } from './components/GlassSideNav'
import { MobileExperience } from './components/MobileExperience'
import { Navbar } from './components/Navbar'
import { NotFound } from './components/NotFound'
import { CONTENT_BY_LOCALE } from './data/content'
import { CINEMA_EASE } from './lib/motion'

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true,
  )

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)')
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches)
    setIsDesktop(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

const STEP_EASING = (t: number) => 1 - Math.pow(1 - t, 4)
const STEP_DURATION = 1.05
const STEP_COOLDOWN_MS = 820
const WHEEL_MIN_DELTA = 18
const WHEEL_INTENSE_DELTA = 180
const INTENSE_WINDOW_MS = 450

function getDocTop(el: HTMLElement): number {
  return el.getBoundingClientRect().top + window.scrollY
}

function getSectionProgressY(el: HTMLElement, progress: number): number {
  const top = getDocTop(el)
  const range = Math.max(0, el.offsetHeight - window.innerHeight)
  return Math.round(top + range * progress)
}

function getScrollStops(): number[] {
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  )
  const clamp = (y: number) => Math.max(0, Math.min(maxScroll, Math.round(y)))

  const reels = document.getElementById('reels')
  const landscape = document.getElementById('landscape')
  const about = document.getElementById('about')
  const clients = document.getElementById('clients')
  const packages = document.getElementById('packages')
  const contacts = document.getElementById('contacts')

  const stops: number[] = []

  if (reels) {
    stops.push(clamp(getSectionProgressY(reels, 0)))
    stops.push(clamp(getSectionProgressY(reels, 0.42)))
    stops.push(clamp(getSectionProgressY(reels, 0.85)))
  }
  if (landscape) {
    stops.push(clamp(getSectionProgressY(landscape, 0.05)))
    stops.push(clamp(getSectionProgressY(landscape, 0.82)))
  }
  if (about) {
    stops.push(clamp(getDocTop(about)))
  }
  if (clients) {
    stops.push(clamp(getDocTop(clients)))
  }
  if (packages) {
    stops.push(clamp(getDocTop(packages)))
  }
  if (contacts) {
    stops.push(clamp(getDocTop(contacts)))
  }

  return stops
}

function getAnchorTargetY(sectionId: string): number | null {
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  )
  const clamp = (y: number) => Math.max(0, Math.min(maxScroll, Math.round(y)))

  if (sectionId === 'reels') return 0
  if (sectionId === 'landscape') {
    const el = document.getElementById('landscape')
    return el ? clamp(getSectionProgressY(el, 0.05)) : null
  }
  const target = document.getElementById(sectionId)
  return target ? clamp(getDocTop(target)) : null
}

export function App() {
  const content = CONTENT_BY_LOCALE.en
  const isDesktop = useIsDesktop()
  const lenisRef = useRef<Lenis | null>(null)
  const isSteppingRef = useRef(false)
  const stepTimerRef = useRef<number | null>(null)
  const lastIntenseRef = useRef(0)
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [modalIndex, setModalIndex] = useState<number | null>(null)

  const isModalOpen = modalIndex !== null

  const cinemaItems = useMemo<CinemaMediaItem[]>(() => {
    const reels: CinemaMediaItem[] = content.reels.slice(0, 3).map((item) => ({
      ...item,
      aspect: '9/16',
    }))
    const landscapes: CinemaMediaItem[] = content.landscapeShowcase.videos
      .slice(0, 2)
      .map((item) => ({
        ...item,
        aspect: '16/9',
      }))
    return [...reels, ...landscapes]
  }, [content.reels, content.landscapeShowcase.videos])

  const reelsCount = Math.min(content.reels.length, 3)

  useEffect(() => {
    document.documentElement.lang = 'en'
  }, [])

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Enable Lenis only on non-touch fine-pointer desktops
  useEffect(() => {
    if (pathname !== '/') return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [pathname])

  // Pause/resume Lenis when Cinema Modal opens/closes
  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (isModalOpen) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [isModalOpen])

  // Desktop slide-by-slide wheel controller over Lenis
  useEffect(() => {
    if (pathname !== '/' || !isDesktop || isModalOpen) return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      const lenis = lenisRef.current
      if (!lenis) return

      const absY = Math.abs(e.deltaY)
      const now = performance.now()

      if (absY > WHEEL_INTENSE_DELTA) {
        const isRepeatedIntense = now - lastIntenseRef.current < INTENSE_WINDOW_MS
        lastIntenseRef.current = now
        if (isRepeatedIntense) {
          if (stepTimerRef.current !== null) {
            window.clearTimeout(stepTimerRef.current)
            stepTimerRef.current = null
          }
          isSteppingRef.current = false
          return
        }
      }

      if (isSteppingRef.current) {
        e.preventDefault()
        e.stopPropagation()
        return
      }

      if (absY <= WHEEL_MIN_DELTA) return

      const stops = getScrollStops()
      if (stops.length === 0) return

      const currentY = window.scrollY
      const dir = e.deltaY > 0 ? 1 : -1

      let targetY: number | undefined
      if (dir > 0) {
        targetY = stops.find((y) => y > currentY + 12)
      } else {
        for (let i = stops.length - 1; i >= 0; i -= 1) {
          if (stops[i] < currentY - 12) {
            targetY = stops[i]
            break
          }
        }
      }

      if (targetY === undefined) return

      e.preventDefault()
      e.stopPropagation()

      isSteppingRef.current = true
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current)
      }
      stepTimerRef.current = window.setTimeout(() => {
        isSteppingRef.current = false
        stepTimerRef.current = null
      }, STEP_COOLDOWN_MS)

      lenis.scrollTo(targetY, {
        duration: STEP_DURATION,
        easing: STEP_EASING,
      })
    }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true })
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current)
        stepTimerRef.current = null
      }
      isSteppingRef.current = false
    }
  }, [pathname, isDesktop, isModalOpen])

  const handleNavigate = useCallback((sectionId: string) => {
    const targetY = getAnchorTargetY(sectionId)
    if (targetY === null) return

    if (lenisRef.current) {
      isSteppingRef.current = true
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current)
      }
      stepTimerRef.current = window.setTimeout(() => {
        isSteppingRef.current = false
        stepTimerRef.current = null
      }, STEP_COOLDOWN_MS)

      lenisRef.current.scrollTo(targetY, {
        duration: STEP_DURATION,
        easing: STEP_EASING,
      })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  const handleTogglePackage = useCallback((name: string) => {
    setSelectedPackage((prev) => (prev === name ? null : name))
  }, [])

  const handleOpenReel = useCallback((index: number) => {
    setModalIndex(index)
  }, [])

  const handleOpenLandscape = useCallback(
    (index: number) => {
      setModalIndex(reelsCount + index)
    },
    [reelsCount],
  )

  const handleCloseModal = useCallback(() => {
    setModalIndex(null)
  }, [])

  const handleGoHome = useCallback(() => {
    window.history.pushState({}, '', '/')
    setPathname('/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#050505] text-[#F2F0EB]">
        <div aria-hidden="true" className="film-grain" />

        {pathname !== '/' ? (
          <NotFound onGoHome={handleGoHome} />
        ) : (
          <>
            <Navbar brand={content.brand} onNavigate={handleNavigate} />
            {isDesktop && <GlassSideNav onNavigate={handleNavigate} />}

            <main className="overflow-x-clip">
              {isDesktop ? (
                <>
                  <ActOneReels
                    reels={content.reels}
                    copy={content.scrollytelling}
                    contact={content.contact}
                    selectedPackage={selectedPackage}
                    isModalOpen={isModalOpen}
                    onOpenReel={handleOpenReel}
                  />
                  <ActTwoLandscape
                    showcase={content.landscapeShowcase}
                    isModalOpen={isModalOpen}
                    onOpenVideo={handleOpenLandscape}
                  />
                  <AboutSection about={content.about} />
                  <ActThreeClientsPackages
                    sectionTitle={content.collaborations.sectionTitle}
                    collaborations={content.collaborations.items}
                    packages={content.packages}
                    contact={content.contact}
                    selectedPackage={selectedPackage}
                    onTogglePackage={handleTogglePackage}
                  />
                </>
              ) : (
                <MobileExperience
                  content={content}
                  selectedPackage={selectedPackage}
                  onTogglePackage={handleTogglePackage}
                  onOpenReel={handleOpenReel}
                  onOpenLandscape={handleOpenLandscape}
                />
              )}

              <section
                id="contacts"
                aria-label="Contacts"
                className="border-t border-[#F2F0EB]/10 bg-[#050505] px-5 py-24 sm:px-8 lg:py-32"
              >
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.9, ease: CINEMA_EASE }}
                  className="mx-auto flex max-w-3xl flex-col items-center text-center"
                >
                  <span className="font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase">
                    Contacts
                  </span>
                  <h2 className="mt-4 text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
                    Let&apos;s work together
                  </h2>
                  <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[#8A8A8A]">
                    Available for short-form reels, YouTube long-form, events, and commercial post-production.
                  </p>
                  <ContactRow
                    contact={content.contact}
                    selectedPackage={selectedPackage}
                    className="mt-9 w-full"
                  />
                </motion.div>
              </section>
            </main>

            <Footer
              contact={content.contact}
              selectedPackage={selectedPackage}
            />

            <CinemaModal
              items={cinemaItems}
              selectedIndex={modalIndex}
              onClose={handleCloseModal}
              onChangeIndex={setModalIndex}
            />
          </>
        )}
      </div>
    </MotionConfig>
  )
}

export default App
