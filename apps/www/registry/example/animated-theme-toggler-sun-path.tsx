import { cn } from "@/lib/utils"
import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const HORIZON = 150
const NOW = { day: 200, night: 304 }

/** The height of the sun: up at x = 90, down at x = 280. */
function trace(from: number, to: number) {
  const points: string[] = []
  for (let x = from; x <= to; x += 2) {
    const y = HORIZON - 76 * Math.sin((Math.PI * (x - 90)) / 190)
    points.push(`${x} ${y.toFixed(2)}`)
  }
  return `M${points.join("L")}`
}

const ORBIT = trace(-6, 422)
const PAST = trace(-6, NOW.day)
const TRAVEL = trace(NOW.day, NOW.night)

const STARS = [
  [34, 96, 0.8],
  [62, 122, 0.6],
  [118, 34, 0.7],
  [146, 92, 0.9],
  [171, 26, 0.6],
  [196, 61, 1.1],
  [226, 30, 0.7],
  [243, 104, 0.6],
  [262, 52, 0.9],
  [291, 86, 0.7],
  [304, 24, 0.6],
  [338, 98, 1],
  [362, 74, 0.6],
  [391, 112, 0.8],
]

const clock = "duration-[2200ms] ease-[cubic-bezier(.5,0,.25,1)]"
const still = "motion-reduce:transition-none"

function Sun({ className, children }: React.ComponentProps<"g">) {
  return (
    <g
      className={cn(
        "transition-[offset-distance] [offset-distance:0%] dark:[offset-distance:100%]",
        clock,
        still,
        className
      )}
      style={{ offsetPath: `path("${TRAVEL}")`, offsetRotate: "0deg" }}
    >
      {children}
    </g>
  )
}

/** Shows the first child by day and the second by night. */
function Swap({ day, night }: { day: string; night: string }) {
  const line = cn("col-start-1 row-start-1 transition duration-700", still)
  return (
    <span className="grid overflow-hidden">
      <span
        className={cn(
          line,
          "dark:-translate-y-full dark:opacity-0",
          "delay-700"
        )}
      >
        {day}
      </span>
      <span
        className={cn(
          line,
          "translate-y-full opacity-0 delay-700 dark:translate-y-0 dark:opacity-100"
        )}
      >
        {night}
      </span>
    </span>
  )
}

export default function AnimatedThemeTogglerSunPath() {
  return (
    <div className="relative h-[236px] w-full max-w-[416px] overflow-hidden rounded-[28px] bg-[#2f70bd] text-white shadow-[0_18px_40px_-20px_#1c3f7a90,0_2px_6px_#0b20401f] dark:bg-[#0b1230] dark:shadow-[0_0_0_1px_#ffffff14]">
      <svg
        aria-hidden="true"
        viewBox="0 0 416 236"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id="sun-path-night" x2="0" y2="1">
            <stop stopColor="#070b1f" />
            <stop offset=".64" stopColor="#1c2a57" />
            <stop offset="1" stopColor="#0b1230" />
          </linearGradient>
          <linearGradient id="sun-path-golden" x2="0" y2="1">
            <stop stopColor="#37508f" />
            <stop offset=".3" stopColor="#a8719a" />
            <stop offset=".5" stopColor="#f08c62" />
            <stop offset=".64" stopColor="#ffc877" />
            <stop offset=".64" stopColor="#c97a78" />
            <stop offset="1" stopColor="#4b3768" />
          </linearGradient>
          <linearGradient id="sun-path-day" x2="0" y2="1">
            <stop stopColor="#1f6fd0" />
            <stop offset=".64" stopColor="#8fc7f5" />
            <stop offset="1" stopColor="#2f70bd" />
          </linearGradient>
          <radialGradient id="sun-path-halo">
            <stop stopColor="#fff" stopOpacity=".95" />
            <stop offset=".16" stopColor="#fffaf0" stopOpacity=".55" />
            <stop offset=".42" stopColor="#fff" stopOpacity=".16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sun-path-dusk">
            <stop stopColor="#ffe9c9" />
            <stop offset=".35" stopColor="#ffb07a" stopOpacity=".7" />
            <stop offset="1" stopColor="#ff7a4a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sun-path-fade" x2="0" y2="1">
            <stop offset=".68" stopColor="#fff" />
            <stop offset=".83" stopColor="#000" />
          </linearGradient>
          <mask
            id="sun-path-line"
            maskUnits="userSpaceOnUse"
            width="416"
            height="236"
          >
            <rect width="416" height="236" fill="url(#sun-path-fade)" />
          </mask>
          <clipPath id="sun-path-sky">
            <rect width="416" height={HORIZON} />
          </clipPath>
          <clipPath id="sun-path-ground">
            <rect y={HORIZON} width="416" height="90" />
          </clipPath>
        </defs>

        <rect width="416" height="236" fill="url(#sun-path-night)" />
        {STARS.map(([x, y, r], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={r}
            fill="#fff"
            className={cn(
              "opacity-0 transition-opacity duration-700 dark:opacity-80 dark:delay-(--rise)",
              still
            )}
            style={{ "--rise": `${1500 + i * 60}ms` } as React.CSSProperties}
          />
        ))}
        {/* Day fades to reveal golden hour, then golden hour fades to reveal night. */}
        <g
          className={cn(
            "transition-opacity duration-1000 dark:opacity-0 dark:delay-[1150ms]",
            still
          )}
        >
          <rect width="416" height="236" fill="url(#sun-path-golden)" />
          <g clipPath="url(#sun-path-sky)">
            <ellipse
              cx="276"
              cy={HORIZON}
              rx="190"
              ry="92"
              fill="url(#sun-path-dusk)"
            />
          </g>
        </g>
        <rect
          width="416"
          height="236"
          fill="url(#sun-path-day)"
          className={cn(
            "transition-opacity delay-1000 duration-1000 dark:opacity-0 dark:delay-100",
            still
          )}
        />

        <g mask="url(#sun-path-line)">
          <path
            d={ORBIT}
            fill="none"
            stroke="#fff"
            strokeOpacity=".28"
            strokeWidth="2.5"
          />
          <path
            d={PAST}
            fill="none"
            stroke="#fff"
            strokeOpacity=".75"
            strokeWidth="2.5"
          />
          <path
            d={TRAVEL}
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeOpacity=".75"
            strokeWidth="2.5"
            strokeDasharray="1 1"
            className={cn(
              "transition-[stroke-dashoffset] [stroke-dashoffset:1] dark:[stroke-dashoffset:0]",
              clock,
              still
            )}
          />
        </g>
        <g clipPath="url(#sun-path-sky)">
          <Sun>
            <circle
              r="74"
              fill="url(#sun-path-halo)"
              className={cn(
                "transition-opacity delay-700 duration-700 dark:opacity-0",
                still
              )}
            />
            <circle r="12" fill="#fffdf4" />
          </Sun>
        </g>
        <rect
          y={HORIZON}
          width="416"
          height="90"
          fill="#050a24"
          fillOpacity=".2"
        />
        <g clipPath="url(#sun-path-ground)">
          <Sun>
            <circle r="12" fill="#5a6da6" />
            <circle
              r="11.25"
              fill="#fff"
              fillOpacity=".12"
              stroke="#fff"
              strokeOpacity=".8"
              strokeWidth="1.5"
            />
          </Sun>
        </g>
        <path d={`M0 ${HORIZON}H416`} stroke="#fff" strokeOpacity=".55" />
      </svg>

      <div className="absolute inset-x-5 top-[18px] flex justify-between text-[13px] font-medium text-white/85">
        <div>
          <Swap day="Sunset" night="Sunrise" />
          <span className="block text-[26px] leading-8 font-medium tracking-[-0.035em] text-white tabular-nums min-[420px]:text-[34px] min-[420px]:leading-10">
            <Swap day="19:18" night="6:42" />
          </span>
        </div>
        <div className="text-right">
          <Swap day="Now 14:02" night="Now 20:54" />
        </div>
      </div>
      <div className="absolute inset-x-5 bottom-[18px] flex justify-between text-[13px] font-medium text-white/85 tabular-nums">
        <Swap day="Sunrise 6:42" night="Sunset 19:18" />
        <span>12 h 36 min</span>
      </div>

      <AnimatedThemeToggler
        aria-label="Dark mode"
        duration={800}
        className="absolute inset-0 cursor-pointer rounded-[28px] outline-offset-[-5px] focus-visible:outline-2 focus-visible:outline-white [&>svg]:hidden"
      />
    </div>
  )
}
