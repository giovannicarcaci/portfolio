import {
  motion,
  type MotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Collaboration, ContactInfo, PackageItem } from '../data/content'
import { buildWhatsappHref } from './ContactRow'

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

  const start = 0.15 + index * 0.04
  const end = 0.82 + index * 0.04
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

  // Arrival: logos glide in from sides so beat 0 (offsetTop) is crisp at center
  const { scrollYProgress: arriveProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'start start'],
  })
  const arriveLeftX = useTransform(arriveProgress, [0, 1], [-120, 0])
  const arriveRightX = useTransform(arriveProgress, [0, 1], [120, 0])
  const arriveOpacity = useTransform(arriveProgress, [0, 1], [0, 1])

  // Sticky progression (2 beats: 0 -> 1.0)
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const showCollabs = latest < 0.35
    const showPackages = latest > 0.65
    setCollabsInteractive((prev) => (prev === showCollabs ? prev : showCollabs))
    setPackagesInteractive((prev) =>
      prev === showPackages ? prev : showPackages,
    )
  })

  // Eyebrow fades out with collaborations
  const eyebrowOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0])
  const eyebrowY = useTransform(scrollYProgress, [0, 0.45], [0, -16])

  // Collaborations slide out to sides (0 -> 0.55)
  const collabLeftX = useTransform(scrollYProgress, [0, 0.55], ['0vw', '-26vw'])
  const collabLeftOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const collabRightX = useTransform(scrollYProgress, [0, 0.55], ['0vw', '26vw'])
  const collabRightOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])

  // Packages header rises from below (0.15 -> 0.90)
  const headerOpacity = useTransform(scrollYProgress, [0.15, 0.82], [0, 1])
  const headerY = useTransform(scrollYProgress, [0.15, 0.82], [56, 0])

  return (
    <section
      id="clients-packages"
      ref={wrapperRef}
      aria-label="Collaborations and packages"
      className="relative h-[200vh] w-full bg-[#050505]"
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
        className="pointer-events-none absolute top-[100vh] h-px w-px"
      />

      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-x-clip px-6 lg:px-8">
        {/* Stage A: Centered Collaborations */}
        <motion.div
          style={{ opacity: arriveOpacity }}
          className={`absolute inset-0 flex flex-col items-center justify-center px-6 will-change-transform ${
            collabsInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <motion.span
            style={{ opacity: eyebrowOpacity, y: eyebrowY }}
            className="mb-12 font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] will-change-transform uppercase"
          >
            {sectionTitle}
          </motion.span>

          <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 sm:flex-row sm:gap-20 xl:gap-28">
            {visibleCollabs.map((collab, index) => {
              const isLeft = index % 2 === 0
              const arriveStyle = { x: isLeft ? arriveLeftX : arriveRightX }
              const exitStyle = isLeft
                ? { x: collabLeftX, opacity: collabLeftOpacity }
                : { x: collabRightX, opacity: collabRightOpacity }

              return (
                <motion.div
                  key={collab.id}
                  style={arriveStyle}
                  className="will-change-transform"
                >
                  <motion.div
                    style={exitStyle}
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
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Stage B: 3 Editorial Packages */}
        <div
          className={`relative z-20 mx-auto w-full max-w-[1440px] ${
            packagesInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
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
    </section>
  )
}
