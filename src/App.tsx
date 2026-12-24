import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CinemaModal, type CinemaMediaItem } from './components/CinemaModal'
import { ContactRow } from './components/ContactRow'
import {
  DesktopSceneStage,
  getSceneGroup,
} from './components/DesktopSceneStage'
import { Footer } from './components/Footer'
import { GlassSideNav } from './components/GlassSideNav'
import { MobileExperience } from './components/MobileExperience'
import { Navbar } from './components/Navbar'
import { NotFound } from './components/NotFound'
import { CONTENT_BY_LOCALE, type ContactInfo } from './data/content'

const TOTAL_SCENES = 9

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

function MobileContactsSection({
  contact,
  selectedPackage,
}: {
  contact: ContactInfo
  selectedPackage: string | null
}) {
  return (
    <section
      id="contacts"
      aria-label="Contacts"
      className="flex min-h-[75vh] items-center justify-center bg-[#050505] px-5 py-20 sm:px-8"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase">
          Contacts
        </span>
        <h2 className="mt-4 text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
          Let&apos;s work together
        </h2>
        <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[#8A8A8A]">
          Available for short-form reels, YouTube long-form, events, and
          commercial post-production.
        </p>
        <ContactRow
          contact={contact}
          selectedPackage={selectedPackage}
          className="mt-9 w-full"
        />
      </div>
    </section>
  )
}

export function App() {
  const content = CONTENT_BY_LOCALE.en
  const isDesktop = useIsDesktop()
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [scene, setScene] = useState(0)
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [modalIndex, setModalIndex] = useState<number | null>(null)

  const isModalOpen = modalIndex !== null

  const sceneRef = useRef(0)
  const isTransitioningRef = useRef(false)
  const gestureConsumedRef = useRef(false)
  const lastWheelTimeRef = useRef(0)
  const lastAbsDeltaRef = useRef(0)
  const lastDirRef = useRef(0)
  const transitionStartRef = useRef(0)
  const accumDeltaRef = useRef(0)
  const transitionTimerRef = useRef<number | null>(null)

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

  // Lock body scroll on desktop home stage
  useEffect(() => {
    if (pathname === '/' && isDesktop) {
      document.body.classList.add('overflow-hidden')
      window.scrollTo(0, 0)
      return () => {
        document.body.classList.remove('overflow-hidden')
      }
    }
    document.body.classList.remove('overflow-hidden')
  }, [pathname, isDesktop])

  // Clear transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current)
      }
    }
  }, [])

  const scheduleUnlock = useCallback((prevScene: number, nextScene: number) => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
    }
    const sameGroup = getSceneGroup(prevScene) === getSceneGroup(nextScene)
    const lockMs = sameGroup ? 620 : 920
    transitionTimerRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false
      transitionTimerRef.current = null
    }, lockMs)
  }, [])

  const goToScene = useCallback(
    (targetIndex: number) => {
      if (isTransitioningRef.current) return
      const next = Math.max(0, Math.min(TOTAL_SCENES - 1, targetIndex))
      const prev = sceneRef.current
      if (next === prev) return

      sceneRef.current = next
      setScene(next)
      accumDeltaRef.current = 0
      isTransitioningRef.current = true
      transitionStartRef.current = performance.now()
      scheduleUnlock(prev, next)
    },
    [scheduleUnlock],
  )

  // Global wheel anti-inertia controller (desktop only, paused when modal open)
  useEffect(() => {
    if (pathname !== '/' || !isDesktop || isModalOpen) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return

      const now = performance.now()
      const deltaY = e.deltaY
      const abs = Math.abs(deltaY)
      const dir = Math.sign(deltaY)
      const dt = now - lastWheelTimeRef.current
      const dirChanged =
        dir !== 0 && lastDirRef.current !== 0 && dir !== lastDirRef.current

      if (dirChanged || dt > 160) {
        accumDeltaRef.current = 0
      }

      if (
        gestureConsumedRef.current &&
        (dt > 260 ||
          (dirChanged && abs > 15) ||
          (abs > lastAbsDeltaRef.current * 1.9 + 25 &&
            dt > 60 &&
            now - transitionStartRef.current > 900))
      ) {
        gestureConsumedRef.current = false
      }

      lastWheelTimeRef.current = now
      lastAbsDeltaRef.current = abs

      if (gestureConsumedRef.current || isTransitioningRef.current) return
      if (abs < 6) return

      accumDeltaRef.current += deltaY
      if (Math.abs(accumDeltaRef.current) >= 24) {
        const stepDir = Math.sign(accumDeltaRef.current)
        const prev = sceneRef.current
        const next = Math.max(0, Math.min(TOTAL_SCENES - 1, prev + stepDir))
        accumDeltaRef.current = 0

        if (next !== prev) {
          sceneRef.current = next
          setScene(next)
          gestureConsumedRef.current = true
          isTransitioningRef.current = true
          lastDirRef.current = stepDir
          transitionStartRef.current = now
          scheduleUnlock(prev, next)
        }
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true })
    }
  }, [pathname, isDesktop, isModalOpen, scheduleUnlock])

  // Keyboard navigation (desktop only, paused when modal open or input focused)
  useEffect(() => {
    if (pathname !== '/' || !isDesktop || isModalOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const target = e.target as HTMLElement | null
      if (target) {
        const tag = target.tagName
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return
        }
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        goToScene(sceneRef.current + 1)
        return
      }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goToScene(sceneRef.current - 1)
        return
      }
      if (e.code === 'Space' || e.key === ' ') {
        if (target?.closest('button, a')) return
        e.preventDefault()
        goToScene(sceneRef.current + 1)
        return
      }
      if (e.key === 'Home') {
        e.preventDefault()
        goToScene(0)
        return
      }
      if (e.key === 'End') {
        e.preventDefault()
        goToScene(TOTAL_SCENES - 1)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pathname, isDesktop, isModalOpen, goToScene])

  const handleNavigate = useCallback(
    (sectionId: string) => {
      if (isDesktop) {
        const map: Record<string, number> = {
          reels: 0,
          landscape: 3,
          about: 5,
          clients: 6,
          packages: 7,
          contacts: 8,
        }
        const targetScene = map[sectionId]
        if (targetScene !== undefined) {
          goToScene(targetScene)
        }
        return
      }
      const el = document.getElementById(sectionId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    },
    [isDesktop, goToScene],
  )

  const handleTogglePackage = useCallback((name: string) => {
    setSelectedPackage((prev) => (prev === name ? null : name))
  }, [])

  const handleOpenVideo = useCallback((index: number) => {
    setModalIndex(index)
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
    sceneRef.current = 0
    setScene(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={
          pathname === '/' && isDesktop
            ? 'relative h-screen w-screen overflow-hidden bg-[#050505] text-[#F2F0EB]'
            : 'relative min-h-screen overflow-x-clip bg-[#050505] text-[#F2F0EB]'
        }
      >
        <div aria-hidden="true" className="film-grain" />

        {pathname !== '/' ? (
          <NotFound onGoHome={handleGoHome} />
        ) : (
          <>
            <Navbar brand={content.brand} onNavigate={handleNavigate} />

            {isDesktop ? (
              <>
                <GlassSideNav scene={scene} onSelectScene={goToScene} />
                <DesktopSceneStage
                  scene={scene}
                  content={content}
                  isModalOpen={isModalOpen}
                  onOpenVideo={handleOpenVideo}
                  selectedPackage={selectedPackage}
                  onSelectPackage={handleTogglePackage}
                />
              </>
            ) : (
              <>
                <main className="overflow-x-clip">
                  <MobileExperience
                    content={content}
                    selectedPackage={selectedPackage}
                    onTogglePackage={handleTogglePackage}
                    onOpenReel={handleOpenReel}
                    onOpenLandscape={handleOpenLandscape}
                  />
                  <MobileContactsSection
                    contact={content.contact}
                    selectedPackage={selectedPackage}
                  />
                </main>
                <Footer
                  contact={content.contact}
                  selectedPackage={selectedPackage}
                />
              </>
            )}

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