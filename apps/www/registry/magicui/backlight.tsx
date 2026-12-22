"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react"

interface BacklightProps extends ComponentPropsWithoutRef<"div"> {
  /** The video, image, or SVG element to apply the backlight effect to. */
  children?: ReactNode
  /** Additional class names for the wrapper div. */
  className?: string
  /** How far the glow spreads, in pixels. */
  blur?: number
  /** Color strength of the glow. `1` keeps the original colors. */
  saturation?: number
  /** Opacity of the glow, from `0` to `1`. */
  opacity?: number
}

export function Backlight({
  blur = 20,
  saturation = 2,
  opacity = 1,
  children,
  className,
  ...props
}: BacklightProps) {
  const id = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ width: number; height: number }>()

  useEffect(() => {
    const content = contentRef.current
    if (!content) return

    const observer = new ResizeObserver(() => {
      setSize({ width: content.offsetWidth, height: content.offsetHeight })
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  // A blur fades out after three deviations. A region based on that distance
  // keeps the glow whole around small elements.
  const spread = blur * 3
  const region = size
    ? {
        filterUnits: "userSpaceOnUse" as const,
        x: -spread,
        y: -spread,
        width: size.width + spread * 2,
        height: size.height + spread * 2,
      }
    : { x: "-50%", y: "-50%", width: "200%", height: "200%" }

  return (
    <div className={className} {...props}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        {/* sRGB keeps the dark tones of the content unchanged. */}
        <filter id={id} colorInterpolationFilters="sRGB" {...region}>
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} />
          <feColorMatrix type="saturate" values={String(saturation)} />
          <feComponentTransfer result="glow">
            <feFuncA type="linear" slope={opacity} />
          </feComponentTransfer>
          {/* Two layers make the glow brighter at the edge of the content. */}
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>

      <div ref={contentRef} style={{ filter: `url(#${id})` }}>
        {children}
      </div>
    </div>
  )
}
