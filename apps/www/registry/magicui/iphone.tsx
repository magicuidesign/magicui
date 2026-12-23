"use client"

import {
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react"

const device = { width: 436, height: 904 }
const screen = { x: 17, y: 15, width: 402, height: 874 }
// Tuck the screen under the bezel so rounding cannot open a gap.
const bleed = 2

const percent = (value: number, total: number) => `${(value / total) * 100}%`

/** Rectangle with the continuous corners used on Apple hardware. */
function roundedRect(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const right = x + width
  const bottom = y + height
  const [a, b, c, d, e, f, g, h] = [
    1.5287, 1.0885, 0.8684, 0.6315, 0.3728, 0.1691, 0.0749, 0,
  ].map((ratio) => ratio * radius)

  return [
    `M${x + a} ${y}H${right - a}`,
    `C${right - b} ${y} ${right - c} ${y + h} ${right - d} ${y + g}`,
    `C${right - e} ${y + f} ${right - f} ${y + e} ${right - g} ${y + d}`,
    `C${right} ${y + c} ${right} ${y + b} ${right} ${y + a}V${bottom - a}`,
    `C${right} ${bottom - b} ${right} ${bottom - c} ${right - g} ${bottom - d}`,
    `C${right - f} ${bottom - e} ${right - e} ${bottom - f} ${right - d} ${bottom - g}`,
    `C${right - c} ${bottom} ${right - b} ${bottom} ${right - a} ${bottom}H${x + a}`,
    `C${x + b} ${bottom} ${x + c} ${bottom} ${x + d} ${bottom - g}`,
    `C${x + e} ${bottom - f} ${x + f} ${bottom - e} ${x + g} ${bottom - d}`,
    `C${x} ${bottom - c} ${x} ${bottom - b} ${x} ${bottom - a}V${y + a}`,
    `C${x} ${y + b} ${x} ${y + c} ${x + g} ${y + d}`,
    `C${x + f} ${y + e} ${x + e} ${y + f} ${x + d} ${y + g}`,
    `C${x + c} ${y} ${x + b} ${y} ${x + a} ${y}Z`,
  ].join("")
}

const screenPath = roundedRect(
  screen.x,
  screen.y,
  screen.width,
  screen.height,
  62
)
// The rim ends under the bezel so its color cannot show at the screen edge.
const rimPath =
  roundedRect(2.5, 1.5, 431, 901, 76) + roundedRect(11, 10, 414, 884, 67.5)
const bezelPath = roundedRect(7, 6, 422, 892, 71.5)

export interface IphoneProps extends HTMLAttributes<HTMLDivElement> {
  /** Image URL. Also serves as the poster when a video is present. */
  src?: string
  /** URL of a muted, looping screen recording. */
  videoSrc?: string
  /** Play the video in view unless the viewer prefers reduced motion. */
  autoPlay?: boolean
  /** HTML content to layer over the 402 × 874 screen. */
  children?: ReactNode
}

function ScreenVideo({
  src,
  poster,
  label,
  autoPlay,
}: {
  src: string
  poster?: string
  label?: string
  autoPlay: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || !autoPlay) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    const syncPlayback = () => {
      video.controls = motion.matches
      if (!visible || motion.matches) {
        video.pause()
        return
      }
      video.play().catch(() => {
        if (visible) video.controls = true
      })
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false
      syncPlayback()
    })
    observer.observe(video)
    motion.addEventListener("change", syncPlayback)
    return () => {
      visible = false
      observer.disconnect()
      motion.removeEventListener("change", syncPlayback)
      video.pause()
    }
  }, [autoPlay, src])

  return (
    <video
      ref={ref}
      aria-label={label}
      className="absolute inset-0 block size-full object-cover"
      src={src}
      poster={poster}
      preload="metadata"
      controls={!autoPlay}
      loop
      muted
      playsInline
    />
  )
}

export function Iphone({
  src,
  videoSrc,
  autoPlay = true,
  children,
  className,
  style,
  "aria-label": label,
  ...props
}: IphoneProps) {
  const id = useId()

  return (
    <div
      className={`relative isolate inline-block w-full align-middle ${className ?? ""}`}
      style={{ aspectRatio: `${device.width} / ${device.height}`, ...style }}
      aria-label={videoSrc ? undefined : label}
      {...props}
    >
      <div
        className="absolute overflow-hidden bg-neutral-100 dark:bg-neutral-900"
        style={{
          left: percent(screen.x - bleed, device.width),
          top: percent(screen.y - bleed, device.height),
          width: percent(screen.width + bleed * 2, device.width),
          height: percent(screen.height + bleed * 2, device.height),
          borderRadius: `${percent(60, screen.width + bleed * 2)} / ${percent(60, screen.height + bleed * 2)}`,
        }}
      >
        {videoSrc ? (
          <ScreenVideo
            src={videoSrc}
            poster={src}
            label={label}
            autoPlay={autoPlay}
          />
        ) : (
          src && (
            <img
              src={src}
              alt=""
              className="absolute inset-0 block size-full max-w-none object-cover object-top"
            />
          )
        )}
      </div>

      {children != null && (
        <div
          className="[container-type:size] pointer-events-none absolute"
          style={{
            left: percent(screen.x, device.width),
            top: percent(screen.y, device.height),
            width: percent(screen.width, device.width),
            height: percent(screen.height, device.height),
          }}
        >
          <div
            className="pointer-events-auto absolute top-0 left-0 origin-top-left overflow-hidden"
            style={{
              width: screen.width,
              height: screen.height,
              borderRadius: 60,
              // tan(atan2()) divides two lengths, which gives a unitless scale.
              transform: `scale(tan(atan2(100cqw, ${screen.width}px)))`,
            }}
          >
            {children}
          </div>
        </div>
      )}

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block size-full"
        viewBox={`0 0 ${device.width} ${device.height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${id}-rim`} x2="0" y2="1">
            <stop stopColor="#c9c5bd" />
            <stop offset=".02" stopColor="#8b8780" />
            <stop offset=".055" stopColor="#efece6" />
            <stop offset=".15" stopColor="#a8a49c" />
            <stop offset=".5" stopColor="#8f8b83" />
            <stop offset=".88" stopColor="#aeaaa2" />
            <stop offset=".95" stopColor="#e6e3dc" />
            <stop offset=".985" stopColor="#7d7972" />
            <stop offset="1" stopColor="#b9b5ad" />
          </linearGradient>
          <linearGradient id={`${id}-key`}>
            <stop stopColor="#d6d2ca" />
            <stop offset=".4" stopColor="#a5a199" />
            <stop offset="1" stopColor="#66635d" />
          </linearGradient>
        </defs>

        <g fill={`url(#${id}-key)`} stroke="#6d6a64" strokeWidth=".6">
          <rect x=".5" y="164" width="5" height="33" rx="1.5" />
          <rect x=".5" y="231" width="5" height="64" rx="1.5" />
          <rect x=".5" y="312" width="5" height="64" rx="1.5" />
          <rect
            x="430.5"
            y="262"
            width="5"
            height="104"
            rx="1.5"
            transform="rotate(180 433 314)"
          />
        </g>
        <path
          d={rimPath}
          fill={`url(#${id}-rim)`}
          fillRule="evenodd"
          stroke="#77736c"
          strokeWidth=".8"
        />
        <path
          d="M2.5 92h6M427.5 92h6M2.5 812h6M427.5 812h6"
          stroke="#6b6861"
          strokeWidth="4"
          strokeOpacity=".7"
        />
        <path d={bezelPath + screenPath} fill="#050506" fillRule="evenodd" />
        <path d={bezelPath} stroke="#2c2b29" strokeWidth="1.5" />
        <rect x="189" y="8" width="58" height="2" rx="1" fill="#1c1c1e" />

        <rect x="155" y="29" width="126" height="37" rx="18.5" fill="#000" />
        <circle cx="262" cy="47.5" r="7" fill="#0b0c13" />
        <circle cx="262" cy="47.5" r="4" fill="#121a2e" />
        <circle cx="260.6" cy="46" r="1.4" fill="#41517c" />
      </svg>
    </div>
  )
}
