import {
  motion,
  type MotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import type {
  Collaboration,
  ContactInfo,
  PackageItem,
  SiteContent,
} from '../data/content'
import { buildWhatsappHref } from './ContactRow'

type ActiveLayer = 'about' | 'clients' | 'packages' | 'none'

interface PackageCardProps {
  pkg: PackageItem
  index: number
  contact: ContactInfo
  selectedPackage: string | null
  packagesInteractive: boolean
  scrollYProgress: MotionValue<number>
  onTogglePackage: (name: string) => void
}

function PackageCard({
  pkg,
  index,
  contact,
  selectedPackage,
  packagesInteractive,
  scrollYProgress,
  onTogglePackage,
}: PackageCardProps) {
  const { num, label } = splitPackageName(pkg.name, index)
  const isSelected = selectedPackage === pkg.name
  const whatsappHref = buildWhatsappHref(contact, pkg.name)

  const start = 0.6 + index * 0.04
  const end = Math.min(1, 0.9 + index * 0.04)
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1])
  const y = useTransform(scrollYProgress, [start, end], [56, 0])

  return (
    <motion.article
      style={{ opacity, y }}
      className={`flex flex-col justify-between bg-[#050505] py-7 pr-6 will-change-transform transition-colors duration-200 lg:py-8 xl:py-10 ${
        index > 0 ? 'border-l border-[#F2F0EB]/14 pl-6 xl:pl-8' : 'xl:pr-8'
      } ${isSelected ? 'bg-[#0A0A0A]' : ''}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#8A8A8A] tabular-nums">
            {num}
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A8A] uppercase">
            {pkg.price}
          </span>
        </div>

        <h3 className="mt-4 text-[clamp(1.15rem,1.45vw,1.5rem)] font-medium tracking-[-0.02em] text-[#F2F0EB]">
          {label}
        </h3>
        <p className="mt-2.5 text-xs leading-relaxed text-[#8A8A8A] xl:text-sm">
          {pkg.subtitle}
        </p>

        <ul className="mt-6 space-y-2.5 border-t border-[#F2F0EB]/10 pt-5">
          {pkg.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F2F0EB]/82"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#8A8A8A]"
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
          tabIndex={packagesInteractive ? 0 : -1}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#25D366]/60 bg-[#0A0A0A] px-4 text-[11px] font-medium tracking-[0.08em] text-[#F2F0EB] transition-colors duration-200 hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#050505] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
        >
          <span>Inquire on WhatsApp</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        <button
          type="button"
          tabIndex={packagesInteractive ? 0 : -1}
          aria-pressed={isSelected}
          aria-label={isSelected ? `Deselect ${label}` : `Select ${label}`}
          onClick={() => onTogglePackage(pkg.name)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] border px-3 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F0EB] ${
            isSelected
              ? 'border-[#F2F0EB] bg-[#F2F0EB] text-[#050505]'
              : 'border-[#F2F0EB]/18 text-[#8A8A8A] hover:border-[#F2F0EB]/55 hover:text-[#F2F0EB]'
          }`}
        >
          {isSelected && <Check className="h-3 w-3" />}
          <span>{isSelected ? 'Selected' : 'Select'}</span>
        </button>
      </div>
    </motion.article>
  )
}

interface ActThreeClientsPackagesProps {
  about: SiteContent['about']
  sectionTitle: string
  collaborations: Collaboration[]
  packages: PackageItem[]
  contact: ContactInfo
  selectedPackage: string | null
  onTogglePackage: (name: string) => void
}

function splitPackageName(name: string, index: number) {
  const match = name.match(/^(\d{2})\.\s*(.+)$/)
  if (match) {
    return { num: match[1], label: match[2] }
  }
  return { num: String(index + 1).padStart(2, '0'), label: name }
}

export function ActThreeClientsPackages({
  about,
  sectionTitle,
  collaborations,
  packages,
  contact,
  selectedPackage,
  onTogglePackage,
}: ActThreeClientsPackagesProps) {
  const stageRef = useRef<HTMLElement | null>(null)
  const [activeLayer, setActiveLayer] = useState<ActiveLayer>('about')

  const visibleCollabs = collaborations.filter((item) => item.visible)
  const packagesInteractive = activeLayer === 'packages'

  // Arrival: About Me glides up cleanly as the unified stage enters viewport
  const { scrollYProgress: arriveProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'start start'],
  })
  const aboutArriveY = useTransform(arriveProgress, [0, 1], [44, 0])
  const aboutArriveOpacity = useTransform(arriveProgress, [0, 1], [0, 1])

  // Sticky progression (3 beats: 0.0 About, 0.5 Collaborations, 1.0 Packages)
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next: ActiveLayer =
      p < 0.22
        ? 'about'
        : p >= 0.34 && p <= 0.66
          ? 'clients'
          : p >= 0.78
            ? 'packages'
            : 'none'
    setActiveLayer((prev) => (prev === next ? prev : next))
  })

  // Layer 1: About Me lateral split (0.0 -> 0.40)
  const aboutLeftX = useTransform(
    scrollYProgress,
    [0, 0.08, 0.4],
    ['0vw', '0vw', '-20vw'],
  )
  const aboutLeftScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.94])
  const aboutLeftOpacity = useTransform(
    scrollYProgress,
    [0, 0.08, 0.36],
    [1, 1, 0],
  )
  const aboutRightX = useTransform(
    scrollYProgress,
    [0, 0.08, 0.4],
    ['0vw', '0vw', '20vw'],
  )
  const aboutRightScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.94])
  const aboutRightOpacity = useTransform(
    scrollYProgress,
    [0, 0.08, 0.36],
    [1, 1, 0],
  )

  // Layer 2: Collaborations eyebrow & logos (beat 0.5)
  const eyebrowY = useTransform(
    scrollYProgress,
    [0.16, 0.46, 0.54, 0.84],
    [20, 0, 0, -18],
  )
  const eyebrowScale = useTransform(
    scrollYProgress,
    [0.16, 0.46, 0.54, 0.84],
    [0.95, 1, 1, 0.95],
  )
  const eyebrowOpacity = useTransform(
    scrollYProgress,
    [0.16, 0.44, 0.56, 0.82],
    [0, 1, 1, 0],
  )

  const collabLeftX = useTransform(
    scrollYProgress,
    [0.14, 0.46, 0.54, 0.86],
    ['-24vw', '0vw', '0vw', '-28vw'],
  )
  const collabLeftScale = useTransform(
    scrollYProgress,
    [0.14, 0.46, 0.54, 0.86],
    [0.86, 1, 1, 0.86],
  )
  const collabLeftOpacity = useTransform(
    scrollYProgress,
    [0.14, 0.44, 0.56, 0.84],
    [0, 1, 1, 0],
  )

  const collabRightX = useTransform(
    scrollYProgress,
    [0.14, 0.46, 0.54, 0.86],
    ['24vw', '0vw', '0vw', '28vw'],
  )
  const collabRightScale = useTransform(
    scrollYProgress,
    [0.14, 0.46, 0.54, 0.86],
    [0.86, 1, 1, 0.86],
  )
  const collabRightOpacity = useTransform(
    scrollYProgress,
    [0.14, 0.44, 0.56, 0.84],
    [0, 1, 1, 0],
  )

  // Layer 3: Packages header rises from below (0.58 -> 0.90)
  const headerOpacity = useTransform(scrollYProgress, [0.58, 0.9], [0, 1])
  const headerY = useTransform(scrollYProgress, [0.58, 0.9], [40, 0])

  return (
    <section
      id="about"
      data-stage="about-clients-packages"
      ref={stageRef}
      aria-label="About, collaborations and packages"
      className="relative h-[300vh] w-full bg-[#050505]"
    >
      {/* Anchor targets matching sticky choreography progress */}
      <div
        id="clients"
        aria-hidden="true"
        className="pointer-events-none absolute top-[100vh] h-px w-px"
      />
      <div
        id="packages"
        aria-hidden="true"
        className="pointer-events-none absolute top-[200vh] h-px w-px"
      />

      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip">
        {/* Layer 1: About Me (beat 0.0) */}
        <motion.div
          style={{ y: aboutArriveY, opacity: aboutArriveOpacity }}
          className={`absolute inset-0 flex items-center justify-center px-12 will-change-transform xl:px-24 ${
            activeLayer === 'about'
              ? 'pointer-events-auto'
              : 'pointer-events-none'
          }`}
        >
          <div className="mx-auto grid w-full max-w-[1280px] grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] items-center gap-16 xl:gap-24">
            <motion.div
              style={{
                x: aboutLeftX,
                scale: aboutLeftScale,
                opacity: aboutLeftOpacity,
              }}
              className="will-change-transform"
            >
              <span className="block font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase">
                {about.title}
              </span>
              <h2 className="mt-7 max-w-[17ch] text-[clamp(2.1rem,3.6vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
                {about.headline}
              </h2>
            </motion.div>

            <motion.div
              style={{
                x: aboutRightX,
                scale: aboutRightScale,
                opacity: aboutRightOpacity,
              }}
              className="flex flex-col justify-between gap-9 border-l border-[#F2F0EB]/12 pl-12 will-change-transform"
            >
              <p className="max-w-[50ch] text-sm leading-[1.8] text-[#8A8A8A] xl:text-[15px]">
                {about.bio}
              </p>

              <ul className="space-y-3.5">
                {about.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#F2F0EB]/88"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-px w-4 shrink-0 bg-[#F2F0EB]/40"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5">
                {about.software.map((sw) => (
                  <div
                    key={sw.name}
                    className="flex items-baseline justify-between gap-4 py-1"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium tracking-tight text-[#F2F0EB]">
                        {sw.name}
                      </span>
                      {sw.primary && (
                        <span className="font-mono text-[9px] tracking-[0.18em] text-[#8A8A8A] uppercase">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-right text-xs text-[#8A8A8A]">
                      {sw.role}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Layer 2: Centered Collaborations (beat 0.5) */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center px-6 ${
            activeLayer === 'clients'
              ? 'pointer-events-auto'
              : 'pointer-events-none'
          }`}
        >
          <motion.span
            style={{
              opacity: eyebrowOpacity,
              y: eyebrowY,
              scale: eyebrowScale,
            }}
            className="mb-12 font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] will-change-transform uppercase"
          >
            {sectionTitle}
          </motion.span>

          <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 sm:flex-row sm:gap-20 xl:gap-28">
            {visibleCollabs.map((collab, index) => {
              const isLeft = index % 2 === 0
              const logoStyle = isLeft
                ? {
                    x: collabLeftX,
                    scale: collabLeftScale,
                    opacity: collabLeftOpacity,
                  }
                : {
                    x: collabRightX,
                    scale: collabRightScale,
                    opacity: collabRightOpacity,
                  }

              return (
                <motion.div
                  key={collab.id}
                  style={logoStyle}
                  className="flex flex-col items-center text-center will-change-transform"
                >
                  <div className="flex h-24 items-center justify-center px-4 sm:h-28">
                    <img
                      src={collab.logoSrc}
                      alt={collab.name}
                      loading="eager"
                      decoding="async"
                      className="max-h-20 w-auto max-w-[240px] object-contain sm:max-h-24"
                    />
                  </div>
                  <p className="mt-5 text-base font-medium tracking-tight text-[#F2F0EB]">
                    {collab.name}
                  </p>
                  {collab.role && (
                    <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-[#8A8A8A]">
                      {collab.role}
                    </p>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Layer 3: 3 Editorial Packages (beat 1.0) */}
        <div
          className={`absolute inset-0 z-20 flex items-center justify-center px-6 lg:px-8 ${
            activeLayer === 'packages'
              ? 'pointer-events-auto'
              : 'pointer-events-none'
          }`}
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <motion.div
              style={{ opacity: headerOpacity, y: headerY }}
              className="mb-8 flex items-end justify-between border-b border-[#F2F0EB]/14 pb-4 will-change-transform"
            >
              <h2 className="text-[clamp(1.5rem,2.4vw,2.25rem)] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
                Packages
              </h2>
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#8A8A8A] uppercase">
                Post-Production • Custom Quotes
              </span>
            </motion.div>

            <div className="grid grid-cols-3 border-b border-[#F2F0EB]/14">
              {packages.map((pkg, index) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  index={index}
                  contact={contact}
                  selectedPackage={selectedPackage}
                  packagesInteractive={packagesInteractive}
                  scrollYProgress={scrollYProgress}
                  onTogglePackage={onTogglePackage}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
