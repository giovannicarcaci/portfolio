import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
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
import { CINEMA_SPRING } from './lib/motion'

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

const ANCHOR_EASING = (t: number) => 1 - Math.pow(1 - t, 4)
const ANCHOR_DURATION = 1.25

function getDocTop(el: HTMLElement): number {
  return el.getBoundingClientRect().top + window.scrollY
}

function getViewportProgressY(el: HTMLElement, progress: number): number {
  const top = getDocTop(el)
  const vh = window.innerHeight
  return Math.round(top - vh + (el.offsetHeight + vh) * progress)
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
    return el ? clamp(getViewportProgressY(el, 0.6)) : null
  }
  if (sectionId === 'about') {
    const el = document.getElementById('about')
    return el ? clamp(getViewportProgressY(el, 0.5)) : null
  }
  if (sectionId === 'clients') {
    const el = document.getElementById('clients-packages')
    return el ? clamp(getViewportProgressY(el, 0.36)) : null
  }
  if (sectionId === 'packages') {
    const el = document.getElementById('clients-packages')
    return el ? clamp(getViewportProgressY(el, 0.7)) : null
  }
  if (sectionId === 'contacts') {
    return maxScroll
  }
  const target = document.getElementById(sectionId)
  return target ? clamp(getDocTop(target)) : null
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
  const smoothProgress = useSpring(scrollYProgress, CINEMA_SPRING)

  const opacity = useTransform(smoothProgress, [0.1, 0.85], [0, 1])
  const y = useTransform(smoothProgress, [0.1, 0.85], [42, 0])
  const scale = useTransform(smoothProgress, [0.1, 0.85], [0.97, 1])

  return (
    <section
      id="contacts"
      ref={sectionRef}
      aria-label="Contacts"
      className="border-t border-[#F2F0EB]/10 bg-[#050505] px-5 py-24 sm:px-8 lg:py-32"
    >
      <motion.div
        style={{ opacity, y, scale }}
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

  // Enable weighted continuous Lenis only on fine-pointer desktops
  useEffect(() => {
    if (pathname !== '/') return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const lenis = new Lenis({
      lerp: 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.65,
      syncTouch: false,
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

  const handleNavigate = useCallback((sectionId: string) => {
    const targetY = getAnchorTargetY(sectionId)
    if (targetY === null) return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, {
        duration: ANCHOR_DURATION,
        easing: ANCHOR_EASING,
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
