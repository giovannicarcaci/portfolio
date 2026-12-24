import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface GlassSideNavProps {
  onNavigate: (sectionId: string) => void
}

const SIDE_NAV_ITEMS = [
  { id: 'reels', label: 'Reels' },
  { id: 'landscape', label: '16:9' },
  { id: 'about', label: 'About' },
  { id: 'clients', label: 'Clients' },
  { id: 'packages', label: 'Packages' },
  { id: 'contacts', label: 'Contacts' },
] as const

type SectionId = (typeof SIDE_NAV_ITEMS)[number]['id']

export function GlassSideNav({ onNavigate }: GlassSideNavProps) {
  const [visible, setVisible] = useState(false)
  const [activeId, setActiveId] = useState<SectionId>('reels')
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null)

  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = 0
      const scrollY = window.scrollY
      const nextVisible = scrollY > 120
      setVisible((prev) => (prev === nextVisible ? prev : nextVisible))

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll > 0 && scrollY >= maxScroll - 80) {
        setActiveId((prev) => (prev === 'contacts' ? prev : 'contacts'))
        return
      }

      const probe = window.innerHeight * 0.42
      let current: SectionId = 'reels'

      for (const item of SIDE_NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (!el) continue
        const top = el.getBoundingClientRect().top
        if (top <= probe) {
          current = item.id
        }
      }

      setActiveId((prev) => (prev === current ? prev : current))
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <motion.nav
      aria-label="Section navigation"
      initial={false}
      animate={
        visible
          ? { opacity: 1, x: 0 }
          : { opacity: 0, x: -14 }
      }
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-1/2 left-5 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-white/[0.15] bg-white/[0.06] px-2.5 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl lg:flex ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {SIDE_NAV_ITEMS.map((item) => {
        const isActive = activeId === item.id
        const isHovered = hoveredId === item.id

        return (
          <div
            key={item.id}
            className="relative flex items-center"
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === item.id ? null : prev))
            }
          >
            <button
              type="button"
              onClick={() => onNavigate(item.id)}
              tabIndex={visible ? 0 : -1}
              aria-label={`Jump to ${item.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="relative flex h-6 w-3 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F2F0EB]/70"
            >
              {isActive && (
                <motion.span
                  layoutId="side-nav-active"
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 26,
                  }}
                  className="absolute h-4 w-[3px] rounded-full bg-[#F2F0EB] shadow-[0_0_10px_rgba(242,240,235,0.75)]"
                />
              )}
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'bg-transparent'
                    : isHovered
                      ? 'bg-[#F2F0EB]/90'
                      : 'bg-[#F2F0EB]/35'
                }`}
              />
            </button>

            <AnimatePresence>
              {isHovered && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute left-full ml-3.5 whitespace-nowrap rounded-full border border-white/[0.14] bg-[#0B0B0B]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F2F0EB] uppercase shadow-[0_6px_20px_rgba(0,0,0,0.45)] backdrop-blur-xl"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </motion.nav>
  )
}
