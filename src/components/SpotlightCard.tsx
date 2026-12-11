import type { HTMLAttributes, MouseEvent, ReactNode } from 'react'

export function updateSpotlightCoords(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)
}

export function clearSpotlightCoords(event: MouseEvent<HTMLElement>) {
  event.currentTarget.style.setProperty('--mouse-x', '-999px')
  event.currentTarget.style.setProperty('--mouse-y', '-999px')
}

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function SpotlightCard({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  return (
    <div
      onMouseMove={(e) => {
        updateSpotlightCoords(e)
        onMouseMove?.(e)
      }}
      onMouseLeave={(e) => {
        clearSpotlightCoords(e)
        onMouseLeave?.(e)
      }}
      className={`spotlight-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
