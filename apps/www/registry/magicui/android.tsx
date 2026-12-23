"use client"

import { useEffect, useId, useRef, type ReactNode, type SVGProps } from "react"

const screen = { x: 16, y: 12, width: 360, height: 800 }

export interface AndroidProps extends SVGProps<SVGSVGElement> {
  /**
   * Frame width in pixels. Set one dimension to preserve the aspect ratio.
   * @default 433
   */
  width?: number
  /**
   * Frame height in pixels. Set one dimension to preserve the aspect ratio.
   * @default 882
   */
  height?: number
  /** Image URL. Also serves as the poster when a video is present. */
  src?: string
  /** URL of a muted, looping screen recording. */
  videoSrc?: string
  /** Play the video in view unless the viewer prefers reduced motion. */
  autoPlay?: boolean
  /** HTML content to layer over the 360 × 800 screen. */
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
      className="block object-cover"
      style={{
        // Tuck 2 units under the bezel so rounding cannot open a gap.
        width: "min(100cqw * 364 / 392, 100cqh * 364 / 824)",
        aspectRatio: "364 / 804",
        borderRadius: "calc(100% * 42 / 364) / calc(100% * 42 / 804)",
      }}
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

export function Android({
  width,
  height,
  src,
  videoSrc,
  autoPlay = true,
  children,
  className,
  style,
  ...props
}: AndroidProps) {
  const id = useId()

  const frame = (
    <svg
      className={videoSrc ? "relative block size-full" : className}
      style={videoSrc ? undefined : style}
      pointerEvents={videoSrc ? "none" : undefined}
      width={width ?? (height === undefined ? 433 : height * (392 / 824))}
      height={height ?? (width === undefined ? 882 : undefined)}
      viewBox="0 0 392 824"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {props["aria-label"] && <title>{props["aria-label"]}</title>}
      <defs>
        <clipPath id={`${id}-screen`}>
          <rect {...screen} rx="40" />
        </clipPath>
        {videoSrc && (
          <mask id={`${id}-cutout`}>
            <rect width="392" height="824" fill="white" />
            <rect {...screen} rx="40" fill="black" />
          </mask>
        )}
        <linearGradient id={`${id}-rim`} x2="0" y2="1">
          <stop stopColor="#b8bbc0" />
          <stop offset=".025" stopColor="#484b50" />
          <stop offset=".06" stopColor="#e0e1e4" />
          <stop offset=".16" stopColor="#777a80" />
          <stop offset=".55" stopColor="#45474c" />
          <stop offset=".91" stopColor="#8c9096" />
          <stop offset=".96" stopColor="#d3d5d9" />
          <stop offset=".99" stopColor="#46484c" />
          <stop offset="1" stopColor="#a4a6ab" />
        </linearGradient>
        <linearGradient id={`${id}-key`}>
          <stop stopColor="#28292c" />
          <stop offset=".75" stopColor="#91949a" />
          <stop offset="1" stopColor="#4e5056" />
        </linearGradient>
      </defs>

      <g mask={videoSrc ? `url(#${id}-cutout)` : undefined}>
        <g fill={`url(#${id}-key)`} stroke="#36383d" strokeWidth=".6">
          <rect x="386" y="156" width="5" height="52" rx="2" />
          <rect x="386" y="248" width="5" height="98" rx="2" />
        </g>
        <rect
          x="4.5"
          y=".5"
          width="383"
          height="823"
          rx="51.5"
          fill={`url(#${id}-rim)`}
          stroke="#45464a"
        />
        <path
          d="M5 78h382M5 746h382"
          stroke="#252628"
          strokeWidth="3"
          strokeOpacity=".6"
        />
        <rect
          x="8"
          y="4"
          width="376"
          height="816"
          rx="48"
          fill="#09090b"
          stroke="#242528"
          strokeWidth="2"
        />
        <rect
          x="9"
          y="5"
          width="374"
          height="814"
          rx="47"
          stroke="white"
          strokeOpacity=".2"
        />
        <rect x="166" y="5" width="60" height="2" rx="1" fill="#09090b" />
      </g>
      <g clipPath={`url(#${id}-screen)`}>
        {!videoSrc && (
          <rect
            {...screen}
            className="fill-neutral-100 dark:fill-neutral-900"
          />
        )}
        {!videoSrc && src && (
          <image {...screen} href={src} preserveAspectRatio="xMidYMid slice" />
        )}
        {children != null && (
          <foreignObject {...screen} pointerEvents="auto">
            {children}
          </foreignObject>
        )}
      </g>

      <g transform="translate(196 32)" pointerEvents="none">
        <circle r="8.5" fill="#070709" stroke="#17171b" />
        <circle r="4.5" fill="#11151f" stroke="#252833" />
        <circle cx="-1.2" cy="-1.4" r="1.6" fill="#495776" />
        <circle cx="1" cy="1.6" r="1" fill="#28354a" />
      </g>
    </svg>
  )

  if (!videoSrc) return frame

  // WebKit paints video inside foreignObject at its unscaled size.
  return (
    <div
      className={`relative inline-grid max-w-full align-middle ${className ?? ""}`}
      style={style}
    >
      <div className="[container-type:size] absolute inset-0 grid place-items-center">
        <ScreenVideo
          label={props["aria-label"]}
          src={videoSrc}
          poster={src}
          autoPlay={autoPlay}
        />
      </div>
      {frame}
    </div>
  )
}
