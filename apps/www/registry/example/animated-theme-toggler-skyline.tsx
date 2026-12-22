import { cn } from "@/lib/utils"
import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const SHORE = 206
const still = "motion-reduce:transition-none"

type Roof = "mast" | "gable" | "step" | "tank" | "slope"

type Building = [
  x: number,
  width: number,
  height: number,
  columns: number,
  rows: number,
  /** Share of each cell that is glass. */
  glassWidth: number,
  glassHeight: number,
  tone: string,
  roof?: Roof,
]

const back = "fill-[#d3dbe4] dark:fill-[#1d2540]"
const mid = "fill-[#e6eaee] dark:fill-[#151b30]"
const front = "fill-[#fbfbfa] dark:fill-[#0e1322]"

/** Back row first, so that nearer buildings cover it. */
const CITY: Building[] = [
  [14, 40, 66, 4, 6, 0.42, 0.5, back],
  [92, 36, 112, 4, 11, 0.4, 0.5, back, "step"],
  [176, 34, 96, 3, 9, 0.44, 0.5, back],
  [262, 40, 152, 4, 15, 0.42, 0.52, back, "mast"],
  [352, 40, 104, 4, 10, 0.42, 0.5, back, "slope"],
  [440, 42, 78, 4, 7, 0.42, 0.5, back],
  [46, 54, 84, 5, 6, 0.5, 0.58, mid, "tank"],
  [196, 58, 118, 3, 12, 0.84, 0.42, mid],
  [298, 60, 90, 6, 7, 0.44, 0.62, mid, "step"],
  [390, 58, 122, 5, 11, 0.46, 0.5, mid],
  [-8, 58, 42, 5, 3, 0.42, 0.58, front],
  [100, 50, 58, 4, 4, 0.42, 0.6, front, "gable"],
  [150, 52, 44, 4, 3, 0.46, 0.62, front],
  [252, 48, 50, 4, 3, 0.42, 0.62, front, "gable"],
  [340, 56, 46, 3, 3, 0.76, 0.52, front],
  [446, 62, 54, 5, 4, 0.42, 0.58, front, "gable"],
]

/** Stable pseudo-random number in [0, 1). */
function chance(a: number, b: number) {
  const value = (a * 7919 + b * 104729 + a * b * 37) % 1009
  return ((value * 509) % 1009) / 1009
}

function roofPath([x, w, h, , , , , , roof]: Building) {
  const y = SHORE - h
  switch (roof) {
    case "gable":
      return `M${x} ${y}l${w / 2}-14l${w / 2} 14z`
    case "step":
      return `M${x + w * 0.2} ${y}v-9h${w * 0.18}v-7h${w * 0.24}v7h${w * 0.18}v9z`
    case "slope":
      return `M${x} ${y}v-6l${w}-16v22z`
    case "tank":
      return `M${x + 9} ${y}v-6h-1v-9l6.5-4l6.5 4v9h-1v6h-1.5v-6h-8v6z`
    case "mast":
      return `M${x + w * 0.22} ${y}v-8h${w * 0.24}v-26h${w * 0.08}v26h${w * 0.24}v8z`
    default:
      return `M${x + w * 0.6} ${y}v-5h${w * 0.22}v5z`
  }
}

function Facade({ building, index }: { building: Building; index: number }) {
  const [x, width, height, columns, rows, glassWidth, glassHeight, tone] =
    building
  const y = SHORE - height
  const cell = { w: (width - 6) / columns, h: (height - 8) / rows }
  const windows = Array.from({ length: columns * rows }, (_, i) => {
    const column = i % columns
    const row = Math.floor(i / columns)
    const seed = index * 31 + i
    return {
      seed,
      lit: chance(seed, 3) > 0.36,
      warm: chance(seed, 11),
      rect: {
        x: x + 3 + (column + (1 - glassWidth) / 2) * cell.w,
        y: y + 5 + (row + (1 - glassHeight) / 2) * cell.h,
        width: cell.w * glassWidth,
        height: cell.h * glassHeight,
      },
    }
  })
  return (
    <g>
      <g className={cn(tone, "transition-[fill] duration-1000", still)}>
        <path d={roofPath(building)} />
        <rect x={x} y={y} width={width} height={height + 1} />
      </g>
      <rect
        x={x + width - 5}
        y={y}
        width="5"
        height={height}
        className="fill-[#1a2740]/8 dark:fill-black/25"
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="url(#skyline-face)"
      />
      <path d={roofPath(building)} fill="#fff" fillOpacity=".13" />
      <rect
        x={x}
        y={SHORE - 60}
        width={width}
        height="60"
        fill="url(#skyline-street)"
        clipPath={height < 60 ? `inset(${60 - height}px 0 0 0)` : undefined}
        className={cn(
          "opacity-0 transition-opacity duration-700 dark:opacity-100 dark:delay-[900ms] dark:duration-[1600ms]",
          still
        )}
      />
      {windows.map(({ seed, rect, lit, warm }) => (
        <g key={seed}>
          <rect
            {...rect}
            fillOpacity={0.55 + chance(seed, 13) * 0.45}
            className={cn(
              "fill-[#aebccb] transition-[fill] duration-1000 dark:fill-[#2a3554]",
              still
            )}
          />
          {lit && (
            <rect
              {...rect}
              fill={
                warm > 0.8 ? "#fff0cf" : warm > 0.35 ? "#ffcf82" : "#ffad52"
              }
              className={cn(
                "opacity-0 transition-opacity delay-(--off) duration-200 dark:opacity-100 dark:delay-(--on)",
                still
              )}
              style={
                {
                  "--on": `${Math.round(350 + 2300 * chance(seed, 7) ** 1.5)}ms`,
                  "--off": `${Math.round(500 * chance(seed, 5))}ms`,
                } as React.CSSProperties
              }
            />
          )}
        </g>
      ))}
    </g>
  )
}

function City() {
  return CITY.map((building, index) => (
    <Facade key={building[0]} building={building} index={index} />
  ))
}

export default function AnimatedThemeTogglerSkyline() {
  return (
    <div className="relative h-[286px] w-full max-w-[496px] overflow-hidden rounded-[26px] bg-[#f4f6f8] text-[#171b22] shadow-[inset_0_0_0_1px_#0000000d,0_24px_40px_-28px_#2b3a5259] transition-colors duration-700 motion-reduce:transition-none dark:bg-[#0c1228] dark:text-white dark:shadow-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 496 286"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id="skyline-day" x2="0" y2="1">
            <stop stopColor="#cbdcec" />
            <stop offset=".72" stopColor="#fafaf8" />
          </linearGradient>
          <linearGradient id="skyline-dusk" x2="0" y2="1">
            <stop stopColor="#0b122b" />
            <stop offset=".28" stopColor="#2a3a6c" />
            <stop offset=".48" stopColor="#7d6390" />
            <stop offset=".66" stopColor="#f3a076" />
          </linearGradient>
          <linearGradient id="skyline-water" x2="0" y2="1">
            <stop
              className="[stop-color:#e9edf1] dark:[stop-color:#6b5a78]"
              stopOpacity=".35"
            />
            <stop
              offset=".35"
              className="[stop-color:#dfe5eb] dark:[stop-color:#141b38]"
              stopOpacity=".8"
            />
            <stop
              offset="1"
              className="[stop-color:#d3dce5] dark:[stop-color:#0a0f22]"
            />
          </linearGradient>
          <linearGradient id="skyline-face" x2="0" y2="1">
            <stop stopColor="#fff" stopOpacity=".13" />
            <stop offset=".7" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="skyline-street" x2="0" y2="1">
            <stop offset=".3" stopColor="#ff9b52" stopOpacity="0" />
            <stop offset="1" stopColor="#ff9b52" stopOpacity=".3" />
          </linearGradient>
          <radialGradient id="skyline-haze">
            <stop stopColor="#ffb27a" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffb27a" stopOpacity="0" />
          </radialGradient>
          <filter id="skyline-ripple" x="0" y="0" width="1" height="1">
            <feTurbulence baseFrequency=".012 .22" numOctaves="2" seed="4" />
            <feDisplacementMap
              in="SourceGraphic"
              scale="9"
              xChannelSelector="R"
              yChannelSelector="G"
              result="wave"
            />
            <feGaussianBlur in="wave" stdDeviation=".5 2.2" />
          </filter>
          <clipPath id="skyline-bay">
            <rect y={SHORE} width="496" height="80" />
          </clipPath>
        </defs>

        {/* Hidden once dusk covers it, so that it does not show at the card's rounded edge. */}
        <rect
          width="496"
          height="286"
          fill="url(#skyline-day)"
          className={cn(
            "transition-opacity duration-0 dark:opacity-0 dark:delay-[1400ms]",
            still
          )}
        />
        <rect
          width="496"
          height="286"
          fill="url(#skyline-dusk)"
          className={cn(
            "opacity-0 transition-opacity duration-[1400ms] dark:opacity-100",
            still
          )}
        />
        <ellipse
          cx="248"
          cy={SHORE}
          rx="300"
          ry="70"
          fill="url(#skyline-haze)"
          className={cn(
            "opacity-0 transition-opacity delay-0 duration-500 dark:opacity-100 dark:delay-700 dark:duration-[1800ms]",
            still
          )}
        />
        <City />
        <g clipPath="url(#skyline-bay)">
          <g filter="url(#skyline-ripple)">
            <g transform={`matrix(1 0 0 -.8 0 ${SHORE * 1.8})`}>
              <rect width="496" height={SHORE} fill="url(#skyline-day)" />
              <rect
                width="496"
                height={SHORE}
                fill="url(#skyline-dusk)"
                className={cn(
                  "opacity-0 transition-opacity duration-[1400ms] dark:opacity-100",
                  still
                )}
              />
              <City />
            </g>
          </g>
          <rect y={SHORE} width="496" height="80" fill="url(#skyline-water)" />
        </g>
        <path
          d={`M0 ${SHORE}H496`}
          className="stroke-[#c3ccd6] dark:stroke-[#ffd9a8]/35"
        />
      </svg>

      <div className="absolute inset-x-6 top-5 flex items-start justify-between">
        <div>
          <p className="text-[22px] leading-7 font-semibold tracking-[-0.025em]">
            Display
          </p>
          <p className="text-[13px] font-medium opacity-70">
            <span className="dark:hidden">Light until 18:40</span>
            <span className="hidden dark:inline">Dark until 6:55</span>
          </p>
        </div>
        <AnimatedThemeToggler
          aria-label="Dark mode"
          variant="rectangle"
          duration={900}
          className="grid size-11 cursor-pointer place-items-center rounded-full bg-white text-[#171b22] shadow-[0_0_0_1px_#1b274014,0_6px_14px_-6px_#1b274066] transition-[scale] duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-current motion-safe:hover:scale-105 motion-safe:active:scale-95 dark:bg-white/14 dark:text-white dark:shadow-[inset_0_0_0_1px_#ffffff2e] dark:backdrop-blur-md [&>svg]:size-[18px]"
        />
      </div>
    </div>
  )
}
