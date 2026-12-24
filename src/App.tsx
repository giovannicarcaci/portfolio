import {
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion'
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
import { CONTENT_BY_LOCALE, type ContactInfo } from './data/content'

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

const BEAT_EASING = (t: number) => 1 - Math.pow(1 - t, 3)
const BEAT_DURATION = 0.85

function getScrollBeats(): number[] {
  const vh = window.innerHeight
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
  const clamp = (y: number) => Math.max(0, Math.min(maxScroll, Math.round(y)))

  const reels = document.getElementById('reels')
  const landscape = document.getElementById('landscape')
  const about = document.getElementById('about')
  const clientsPackages = document.getElementById('clients-packages')
  const contacts = document.getElementById('contacts')

  if (!reels || !landscape || !about || !clientsPackages || !contacts) {
    return []
  }

  return [
    clamp(reels.offsetTop),
    clamp(reels.offsetTop + 0.5 * (reels.offsetHeight - vh)),
    clamp(reels.offsetTop + (reels.offsetHeight - vh)),
    clamp(landscape.offsetTop),
    clamp(landscape.offsetTop + (landscape.offsetHeight - vh)),
    clamp(about.offsetTop),
    clamp(clientsPackages.offsetTop),
    clamp(clientsPackages.offsetTop + (clientsPackages.offsetHeight - vh)),
    clamp(Math.min(contacts.offsetTop, maxScroll)),
  ]
}

const SECTION_TO_BEAT_INDEX: Record<string, number> = {
  reels: 0,
  landscape: 3,
  about: 5,
  clients: 6,
  packages: 7,
  contacts: 8,
}

function getNearestBeatIndex(beats: number[], scrollY: number): number {
  let nearest = 0
  let minDiff = Infinity
  for (let i = 0; i < beats.length; i++) {
    const diff = Math.abs(beats[i] - scrollY)
    if (diff < minDiff) {
      minDiff = diff
      nearest = i
    }
  }
  return nearest
}

function getAnchorTargetY(sectionId: string): { y: number; beatIndex: number | null } | null {
  const beats = getScrollBeats()
  const beatIndex = SECTION_TO_BEAT_INDEX[sectionId]
  if (beats.length === 9 && beatIndex !== undefined) {
    return { y: beats[beatIndex], beatIndex }
  }
  const target = document.getElementById(sectionId)
  return target ? { y: target.offsetTop, beatIndex: null } : null
}

function ContactsSection({
  contact,
  selectedPackage,
}: {
  contact: ContactInfo
  selectedPackage: string | null
}) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end end'],
  })

  const opacity = useTransform(scrollYProgress, [0, 0.85], [0.15, 1])
  const y = useTransform(scrollYProgress, [0, 0.85], [36, 0])
  const scale = useTransform(scrollYProgress, [0, 0.85], [0.98, 1])

  return (
    <section
      id="contacts"
      ref={sectionRef}
      aria-label="Contacts"
      className="flex min-h-[75vh] items-center justify-center bg-[#050505] px-5 py-20 sm:px-8"
    >
      <motion.div
        style={{ opacity, y, scale }}
        className="mx-auto flex max-w-3xl flex-col items-center text-center will-change-transform"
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
          contact={contact}
          selectedPackage={selectedPackage}
          className="mt-9 w-full"
        />
      </motion.div>
    </section>
  )
}

export function App() {
  const content = CONTENT_BY_LOCALE.en
  const isDesktop = useIsDesktop()
  const lenisRef = useRef<Lenis | null>(null)
  const currentBeatRef = useRef(0)
  const isModalOpenRef = useRef(false)
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [modalIndex, setModalIndex] = useState<number | null>(null)

  const isModalOpen = modalIndex !== null
  isModalOpenRef.current = isModalOpen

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

  // Enable Lenis + 1-beat-per-gesture wheel controller only on fine-pointer desktops
  useEffect(() => {
    if (pathname !== '/' || !isDesktop) return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    let gestureLocked = false
    let lastWheelTime = 0
    let transitionStartTime = 0

    const onWheel = (e: WheelEvent) => {
      if (isModalOpenRef.current) return
      if (Math.abs(e.deltaY) < 10) return

      const now = performance.now()
      if (gestureLocked) {
        if (now - lastWheelTime > 160 && now - transitionStartTime >= 700) {
          gestureLocked = false
        } else {
          e.preventDefault()
          lastWheelTime = now
          return
        }
      }

      const beats = getScrollBeats()
      if (beats.length === 0) return

      e.preventDefault()
      const currentIdx = getNearestBeatIndex(beats, window.scrollY)
      const baseIdx = Math.abs(beats[currentBeatRef.current] - window.scrollY) < 60
        ? currentBeatRef.current
        : currentIdx
      const nextIdx = Math.max(
        0,
        Math.min(beats.length - 1, baseIdx + Math.sign(e.deltaY)),
      )

      currentBeatRef.current = nextIdx
      gestureLocked = true
      transitionStartTime = now
      lastWheelTime = now

      lenis.scrollTo(beats[nextIdx], {
        duration: BEAT_DURATION,
        easing: BEAT_EASING,
        lock: true,
        force: true,
      })
    }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })

    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [pathname, isDesktop])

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

  const handleNavigate = useCallback((sectionId: string) => {
    const target = getAnchorTargetY(sectionId)
    if (!target) return

    if (target.beatIndex !== null) {
      currentBeatRef.current = target.beatIndex
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target.y, {
        duration: BEAT_DURATION,
        easing: BEAT_EASING,
        lock: true,
        force: true,
      })
    } else {
      window.scrollTo({ top: target.y, behavior: 'smooth' })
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
                  <AboutSection about={content.about} scrollLinked />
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

              <ContactsSection
                contact={content.contact}
                selectedPackage={selectedPackage}
              />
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
