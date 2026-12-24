import {
  cubicBezier,
  motion,
  type MotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Collaboration, ContactInfo, PackageItem } from '../data/content'
import { CINEMA_EASE, CINEMA_SPRING } from '../lib/motion'
import { buildWhatsappHref } from './ContactRow'

const CINEMA_EASE_FN = cubicBezier(...CINEMA_EASE)

interface PackageCardProps {
  pkg: PackageItem
  index: number
  contact: ContactInfo
  selectedPackage: string | null
  packagesInteractive: boolean
  smoothProgress: MotionValue<number>
  onTogglePackage: (name: string) => void
}

function PackageCard({
  pkg,
  index,
  contact,
  selectedPackage,
  packagesInteractive,
  smoothProgress,
  onTogglePackage,
}: PackageCardProps) {
  const { num, label } = splitPackageName(pkg.name, index)
  const isSelected = selectedPackage === pkg.name
  const whatsappHref = buildWhatsappHref(contact, pkg.name)

  const start = 0.28 + index * 0.05
  const end = 0.7 + index * 0.05
  const opacity = useTransform(smoothProgress, [start, end], [0, 1], {
    ease: CINEMA_EASE_FN,
  })
  const y = useTransform(smoothProgress, [start, end], [72, 0], {
    ease: CINEMA_EASE_FN,
  })

  return (
    <motion.article
      style={{ opacity, y }}
      className={`flex flex-col justify-between bg-[#050505] py-7 pr-6 transition-colors duration-200 lg:py-8 xl:py-10 ${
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
  sectionTitle,
  collaborations,
  packages,
  contact,
  selectedPackage,
  onTogglePackage,
}: ActThreeClientsPackagesProps) {
  const wrapperRef = useRef<HTMLElement | null>(null)
  const [collabsInteractive, setCollabsInteractive] = useState(true)
  const [packagesInteractive, setPackagesInteractive] = useState(false)

  const visibleCollabs = collaborations.filter((item) => item.visible)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })
  const smoothProgress = useSpring(scrollYProgress, CINEMA_SPRING)

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const showCollabs = latest < 0.45
    const showPackages = latest > 0.5
    setCollabsInteractive((prev) => (prev === showCollabs ? prev : showCollabs))
    setPackagesInteractive((prev) =>
      prev === showPackages ? prev : showPackages,
    )
  })

  // Collaborations breathe softly in center, then split symmetrically to left & right
  const eyebrowOpacity = useTransform(smoothProgress, [0.14, 0.42], [1, 0], {
    ease: CINEMA_EASE_FN,
  })
  const eyebrowY = useTransform(smoothProgress, [0.14, 0.42], [0, -18], {
    ease: CINEMA_EASE_FN,
  })
  const collabScale = useTransform(
    smoothProgress,
    [0, 0.16, 0.62],
    [0.98, 1.03, 0.92],
    { ease: CINEMA_EASE_FN },
  )
  const collabLeftX = useTransform(
    smoothProgress,
    [0.18, 0.64],
    ['0vw', '-28vw'],
    { ease: CINEMA_EASE_FN },
  )
  const collabLeftOpacity = useTransform(smoothProgress, [0.18, 0.54], [1, 0], {
    ease: CINEMA_EASE_FN,
  })
  const collabRightX = useTransform(
    smoothProgress,
    [0.18, 0.64],
    ['0vw', '28vw'],
    { ease: CINEMA_EASE_FN },
  )
  const collabRightOpacity = useTransform(
    smoothProgress,
    [0.18, 0.54],
    [1, 0],
    { ease: CINEMA_EASE_FN },
  )

  // Packages header leads the staggered rise from below
  const headerOpacity = useTransform(smoothProgress, [0.24, 0.62], [0, 1], {
    ease: CINEMA_EASE_FN,
  })
  const headerY = useTransform(smoothProgress, [0.24, 0.64], [48, 0], {
    ease: CINEMA_EASE_FN,
  })

  return (
    <section
      ref={wrapperRef}
      aria-label="Collaborations and packages"
      className="relative min-h-[210vh] w-full bg-[#050505]"
    >
      {/* Anchor targets matching sticky choreography progress */}
      <div
        id="clients"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 h-px w-px"
      />
      <div
        id="packages"
        aria-hidden="true"
        className="pointer-events-none absolute top-[105vh] h-px w-px"
      />

      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip px-6 lg:px-8">
        {/* Stage A: Centered Collaborations */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center px-6 ${
            collabsInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <motion.span
            style={{ opacity: eyebrowOpacity, y: eyebrowY }}
            className="mb-12 font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase"
          >
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, ease: CINEMA_EASE }}
              className="inline-block"
            >
              {sectionTitle}
            </motion.span>
          </motion.span>

          <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 sm:flex-row sm:gap-20 xl:gap-28">
            {visibleCollabs.map((collab, index) => {
              const isLeft = index % 2 === 0
              const motionStyle = isLeft
                ? {
                    x: collabLeftX,
                    scale: collabScale,
                    opacity: collabLeftOpacity,
                  }
                : {
                    x: collabRightX,
                    scale: collabScale,
                    opacity: collabRightOpacity,
                  }

              return (
                <motion.div
                  key={collab.id}
                  style={motionStyle}
                  className="group flex flex-col items-center text-center"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 28, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.9,
                      delay: 0.08 + index * 0.1,
                      ease: CINEMA_EASE,
                    }}
                    className="flex flex-col items-center"
                  >
                    <div className="flex h-24 items-center justify-center px-4 sm:h-28">
                      <img
                        src={collab.logoSrc}
                        alt={collab.name}
                        loading="lazy"
                        className="max-h-20 w-auto max-w-[240px] object-contain opacity-75 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 sm:max-h-24"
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
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Stage B: 3 Editorial Packages */}
        <div
          className={`relative z-20 mx-auto w-full max-w-[1440px] ${
            packagesInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <motion.div
            style={{ opacity: headerOpacity, y: headerY }}
            className="mb-8 flex items-end justify-between border-b border-[#F2F0EB]/14 pb-4"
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
                smoothProgress={smoothProgress}
                onTogglePackage={onTogglePackage}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
