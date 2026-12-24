import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { CINEMA_EASE } from '../lib/motion'

interface GlassSideNavProps {
  scene: number
  onSelectScene: (scene: number) => void
}

const SIDE_NAV_ITEMS = [
  { id: 'reels', label: 'Reels', targetScene: 0, activeScenes: [0, 1, 2] },
  { id: 'landscape', label: '16:9', targetScene: 3, activeScenes: [3, 4] },
  { id: 'about', label: 'About', targetScene: 5, activeScenes: [5] },
  { id: 'clients', label: 'Clients', targetScene: 6, activeScenes: [6] },
  { id: 'packages', label: 'Packages', targetScene: 7, activeScenes: [7] },
  { id: 'contacts', label: 'Contacts', targetScene: 8, activeScenes: [8] },
] as const

type SectionId = (typeof SIDE_NAV_ITEMS)[number]['id']

export function GlassSideNav({ scene, onSelectScene }: GlassSideNavProps) {
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null)
  const visible = scene > 0

  return (
    <motion.nav
      aria-label="Section navigation"
      initial={false}
      animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
      transition={{ duration: 0.45, ease: CINEMA_EASE }}
      className={`fixed top-1/2 left-5 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2.5 py-3 shadow-[var(--glass-shadow)] backdrop-blur-xl lg:flex ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {SIDE_NAV_ITEMS.map((item) => {
        const isActive = (item.activeScenes as readonly number[]).includes(scene)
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
              onClick={() => onSelectScene(item.targetScene)}
              tabIndex={visible ? 0 : -1}
              aria-label={`Jump to ${item.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="relative flex h-6 w-3 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]/70"
            >
              {isActive && (
                <motion.span
                  layoutId="side-nav-active"
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 26,
                  }}
                  className="absolute h-4 w-[3px] rounded-full bg-[var(--ink-primary)]"
                />
              )}
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'bg-transparent'
                    : isHovered
                      ? 'bg-[var(--ink-primary)]'
                      : 'bg-[var(--ink-muted)]'
                }`}
              />
            </button>

            <AnimatePresence>
              {isHovered && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.18, ease: CINEMA_EASE }}
                  className="pointer-events-none absolute left-full ml-3.5 whitespace-nowrap rounded-full border border-[var(--glass-border)] bg-[var(--surface-elevated)]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-primary)] uppercase shadow-[var(--glass-shadow)] backdrop-blur-xl"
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
