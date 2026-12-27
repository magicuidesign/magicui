import { useId, type ReactElement } from "react"

type BacklightProps = {
  /** The video, image, or SVG element to apply the backlight effect to. */
  children?: ReactElement
  /** Additional class names for the wrapper div. */
  className?: string
  /** The blur intensity of the backlight glow effect. */
  blur?: number
  /** Image URL for a static glow behind an embedded player. */
  poster?: string
}

export function Backlight({
  blur = 20,
  children,
  className,
  poster,
}: BacklightProps) {
  const id = useId()

  return (
    <div className={className}>
      {!poster && (
        <svg width="0" height="0" aria-hidden="true">
          <filter
            id={id}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation={blur} />
            <feColorMatrix type="saturate" values="1.5" result="glow" />
            <feComposite in="SourceGraphic" in2="glow" operator="over" />
          </filter>
        </svg>
      )}
      <div
        className={poster ? "relative isolate" : undefined}
        style={poster ? undefined : { filter: `url(#${id})` }}
      >
        {children}
        {poster && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center"
            style={{
              backgroundImage: `url(${JSON.stringify(poster)})`,
              filter: `blur(${blur}px) saturate(2)`,
            }}
          />
        )}
      </div>
    </div>
  )
}
