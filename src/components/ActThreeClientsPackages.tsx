import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Collaboration, ContactInfo, PackageItem } from '../data/content'
import { buildWhatsappHref } from './ContactRow'

const SCROLL_SPRING = { stiffness: 55, damping: 22, mass: 0.65 }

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
  const [packagesInteractive, setPackagesInteractive] = useState(false)

  const visibleCollabs = collaborations.filter((item) => item.visible)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })
  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING)

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const active = latest > 0.5
    setPackagesInteractive((prev) => (prev === active ? prev : active))
  })

  // Collaborations split and exit smoothly to left & right
  const eyebrowOpacity = useTransform(smoothProgress, [0.14, 0.42], [1, 0])
  const collabLeftX = useTransform(smoothProgress, [0.18, 0.64], ['0vw', '-28vw'])
  const collabLeftOpacity = useTransform(smoothProgress, [0.18, 0.56], [1, 0])
  const collabRightX = useTransform(smoothProgress, [0.18, 0.64], ['0vw', '28vw'])
  const collabRightOpacity = useTransform(smoothProgress, [0.18, 0.56], [1, 0])

  // 3 Packages rise continuously from below
  const packagesOpacity = useTransform(smoothProgress, [0.28, 0.74], [0, 1])
  const packagesY = useTransform(smoothProgress, [0.28, 0.78], [88, 0])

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
            packagesInteractive ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <motion.span
            style={{ opacity: eyebrowOpacity }}
            className="mb-12 font-mono text-[11px] tracking-[0.26em] text-[#8A8A8A] uppercase"
          >
            {sectionTitle}
          </motion.span>

          <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 sm:flex-row sm:gap-20 xl:gap-28">
            {visibleCollabs.map((collab, index) => {
              const isLeft = index % 2 === 0
              const motionStyle = isLeft
                ? { x: collabLeftX, opacity: collabLeftOpacity }
                : { x: collabRightX, opacity: collabRightOpacity }

              return (
                <motion.div
                  key={collab.id}
                  style={motionStyle}
                  className="group flex flex-col items-center text-center"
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
              )
            })}
          </div>
        </div>

        {/* Stage B: 3 Editorial Packages */}
        <motion.div
          style={{ opacity: packagesOpacity, y: packagesY }}
          className={`relative z-20 mx-auto w-full max-w-[1440px] ${
            packagesInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="mb-8 flex items-end justify-between border-b border-[#F2F0EB]/14 pb-4">
            <h2 className="text-[clamp(1.5rem,2.4vw,2.25rem)] font-semibold tracking-[-0.03em] text-[#F2F0EB]">
              Packages
            </h2>
            <span className="font-mono text-[11px] tracking-[0.22em] text-[#8A8A8A] uppercase">
              Post-Production • Custom Quotes
            </span>
          </div>

          <div className="grid grid-cols-3 border-b border-[#F2F0EB]/14">
            {packages.map((pkg, index) => {
              const { num, label } = splitPackageName(pkg.name, index)
              const isSelected = selectedPackage === pkg.name
              const whatsappHref = buildWhatsappHref(contact, pkg.name)

              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col justify-between bg-[#050505] py-7 pr-6 transition-colors duration-200 lg:py-8 xl:py-10 ${
                    index > 0
                      ? 'border-l border-[#F2F0EB]/14 pl-6 xl:pl-8'
                      : 'xl:pr-8'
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
                      aria-label={
                        isSelected
                          ? `Deselect ${label}`
                          : `Select ${label}`
                      }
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
                </article>
              )
            })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
