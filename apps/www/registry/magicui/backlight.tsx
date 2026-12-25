"use client"

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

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

const VIDEO_EVENTS = ["play", "pause", "seeked", "ratechange"]
const MAX_DRIFT_SECONDS = 0.2

const subscribe = () => () => undefined

/** Keeps the silent video in the glow in step with the visible one. */
function mirrorVideo(
  source: HTMLVideoElement,
  mirror: HTMLVideoElement,
  signal: AbortSignal
) {
  mirror.muted = true
  mirror.controls = false

  const sync = () => {
    mirror.playbackRate = source.playbackRate
    if (Math.abs(mirror.currentTime - source.currentTime) > MAX_DRIFT_SECONDS) {
      mirror.currentTime = source.currentTime
    }
    if (source.paused) {
      mirror.pause()
    } else {
      mirror.play().catch(() => undefined)
    }
  }

  for (const event of VIDEO_EVENTS) {
    source.addEventListener(event, sync, { signal })
  }
  sync()
}

export function Backlight({
  blur = 20,
  saturation = 2,
  opacity = 0.6,
  children,
  className,
  ...props
}: BacklightProps) {
  const glowRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  // The server HTML has only the content. The glow copy is added in the browser.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  useEffect(() => {
    const glow = glowRef.current
    const content = contentRef.current
    if (!isClient || !glow || !content) return

    // The copy must not take focus.
    glow.inert = true

    const controller = new AbortController()
    const mirrors = glow.querySelectorAll("video")
    for (const [index, source] of content.querySelectorAll("video").entries()) {
      const mirror = mirrors[index]
      if (mirror) mirrorVideo(source, mirror, controller.signal)
    }
    return () => controller.abort()
  }, [isClient, children])

  return (
    <div className={cn("relative", className)} {...props}>
      {/* A blurred copy, because iOS Safari ignores SVG filters on videos and
          animated content. */}
      {isClient && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            filter: `blur(${blur}px) saturate(${saturation})`,
            opacity,
          }}
        >
          {children}
        </div>
      )}
      <div ref={contentRef} className="relative h-full">
        {children}
      </div>
    </div>
  )
}
