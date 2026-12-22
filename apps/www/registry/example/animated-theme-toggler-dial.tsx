import { cn } from "@/lib/utils"
import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const LEVEL = { day: 80, night: 20 }
const TICKS = Array.from({ length: 41 }, (_, i) => i * 2.5)
const DIGITS = ["8", "7", "6", "5", "4", "3", "2"]

/** A heavy, slightly underdamped spring. */
const SPRING =
  "linear(0,0.056,0.19,0.362,0.54,0.703,0.84,0.946,1.02,1.066,1.089,1.095,1.089,1.075,1.059,1.042,1.027,1.014,1.004,0.998,0.993,0.991,0.991,0.992,0.993,0.995,0.996,0.998,0.999,1,1)"

const face =
  "bg-[linear-gradient(170deg,#f6f6f4,#e4e4e0)] shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_#0000000f,0_1px_2px_#0000001f,0_22px_34px_-22px_#00000059] dark:bg-[linear-gradient(170deg,#232426,#161718)] dark:shadow-[inset_0_1px_0_#ffffff1f,inset_0_0_0_1px_#ffffff0d,0_22px_34px_-20px_#000]"

function Tick({ level }: { level: number }) {
  const lit = level <= LEVEL.night
  const moving = level > LEVEL.night && level <= LEVEL.day
  const major = level % 25 === 0
  const line = {
    y1: major ? -103 : -101,
    y2: -93,
    strokeLinecap: "round",
  } as const
  return (
    <g
      transform={`rotate(${level * 2.7 - 135})`}
      strokeWidth={major ? 2.5 : 1.75}
    >
      <line {...line} className="stroke-black/20 dark:stroke-white/18" />
      {(lit || moving) && (
        <line
          {...line}
          stroke="#ff5416"
          className={cn(
            "transition-opacity delay-(--on) duration-150 motion-reduce:transition-none dark:delay-(--off)",
            moving && "dark:opacity-0"
          )}
          style={
            {
              "--on": `${90 + (level - LEVEL.night) * 7}ms`,
              "--off": `${90 + (LEVEL.day - level) * 7}ms`,
            } as React.CSSProperties
          }
        />
      )}
    </g>
  )
}

export default function AnimatedThemeTogglerDial() {
  return (
    <div
      className={cn(
        "flex h-[236px] w-full max-w-[416px] items-center justify-center gap-6 rounded-[26px] px-3 min-[420px]:justify-between min-[420px]:pr-8",
        face
      )}
    >
      <div className="relative size-[212px] shrink-0">
        <svg
          aria-hidden="true"
          viewBox="-106 -106 212 212"
          className="pointer-events-none absolute inset-0 size-full"
        >
          {TICKS.map((level) => (
            <Tick key={level} level={level} />
          ))}
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-[27px] rounded-full bg-black/10 shadow-[0_3px_3px_#00000038,0_14px_16px_-2px_#0000004d,0_30px_30px_-8px_#00000047] dark:shadow-[0_3px_3px_#0009,0_16px_18px_#000c]"
        />
        <AnimatedThemeToggler
          aria-label="Dark mode"
          duration={700}
          style={{ transitionTimingFunction: SPRING }}
          className={cn(
            "absolute inset-[28px] rotate-[81deg] cursor-pointer rounded-full transition-[rotate] duration-[1800ms] motion-reduce:transition-none dark:-rotate-[81deg]",
            "bg-[repeating-conic-gradient(#8d8d89_0_.9deg,#fbfbf9_1.7deg_2.1deg,#8d8d89_3deg)] dark:bg-[repeating-conic-gradient(#0a0a0b_0_.9deg,#6b6c70_1.7deg_2.1deg,#0a0a0b_3deg)]",
            "before:absolute before:inset-[7px] before:rounded-full before:bg-[repeating-radial-gradient(circle,#00000009_0_.5px,transparent_.5px_1.5px),linear-gradient(#dcdcd8,#dcdcd8)] dark:before:bg-[repeating-radial-gradient(circle,#ffffff0b_0_.5px,transparent_.5px_1.5px),linear-gradient(#2a2b2d,#2a2b2d)]",
            "after:absolute after:top-[14px] after:left-1/2 after:h-6 after:w-[5px] after:-translate-x-1/2 after:rounded-full after:bg-[#ff5416] after:shadow-[inset_0_1px_2px_#7a1d00]",
            "focus-visible:outline-foreground focus-visible:outline-2 focus-visible:outline-offset-2 [&>svg]:hidden"
          )}
        />
        {/* The light stays still while the metal turns beneath it. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[28px] rounded-full bg-[linear-gradient(160deg,#fff6,transparent_35%,transparent_60%,#0005)] [mask:radial-gradient(closest-side,transparent_calc(100%-7px),#000_calc(100%-6px))] dark:bg-[linear-gradient(160deg,#fff4,transparent_35%,transparent_60%,#0009)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[35px] rounded-full bg-[conic-gradient(from_-32deg,#fffd,#fff0_12%,#0000001f_24%,#fff0_36%,#fffb_50%,#fff0_62%,#00000024_76%,#fff0_88%,#fffd)] shadow-[inset_0_1px_1px_#fff,inset_0_-1px_2px_#0000004d,0_0_0_1px_#00000026] dark:bg-[conic-gradient(from_-32deg,#ffffff38,#fff0_12%,#0006_24%,#fff0_36%,#ffffff29_50%,#fff0_62%,#0006_76%,#fff0_88%,#ffffff38)] dark:shadow-[inset_0_1px_1px_#fff5,inset_0_-1px_2px_#000,0_0_0_1px_#000]"
        />
      </div>

      <div className="hidden h-[172px] w-[116px] flex-col justify-between text-[#1b1b1a] min-[420px]:flex dark:text-[#ededeb]">
        <p className="text-[13px] font-medium tracking-tight">Brightness</p>
        <p
          aria-hidden="true"
          className="flex h-16 items-start overflow-hidden text-[64px] leading-16 font-light tracking-[-0.05em] tabular-nums [mask:linear-gradient(transparent,#000_16%,#000_84%,transparent)]"
        >
          <span className="flex flex-col transition-transform duration-[1200ms] ease-[cubic-bezier(.4,0,.1,1)] motion-reduce:transition-none dark:-translate-y-[384px]">
            {DIGITS.map((digit) => (
              <span key={digit}>{digit}</span>
            ))}
          </span>
          0<span className="mt-1.5 ml-1.5 text-xl leading-6 opacity-45">%</span>
        </p>
        <p className="text-[13px] tracking-tight opacity-60">
          <span className="dark:hidden">Day, until 20:00</span>
          <span className="hidden dark:inline">Night, until 7:00</span>
        </p>
      </div>
    </div>
  )
}
