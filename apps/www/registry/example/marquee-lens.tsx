"use client"

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react"
import {
  animate,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  type AnimationPlaybackControls,
} from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

interface Brand {
  name: string
  type: string
  tones: [string, string]
  mark: ReactNode
}

const a = { fill: "var(--a)" }
const b = { fill: "var(--b)" }

const rows: Brand[][] = [
  [
    {
      name: "Kestrel",
      type: "font-semibold tracking-[-0.045em]",
      tones: ["#ff5a1f", "#ffa928"],
      mark: (
        <>
          <path d="M12 3 2 21l10-6z" style={a} />
          <path d="m12 3 10 18-10-6z" style={b} />
        </>
      ),
    },
    {
      name: "oriel",
      type: "font-medium tracking-[-0.02em]",
      tones: ["#7a3cff", "#d9a8ff"],
      mark: (
        <>
          <path d="M3 22V11a9 9 0 0 1 18 0v11z" style={a} />
          <path d="M8 22V12a4 4 0 0 1 8 0v10z" style={b} />
        </>
      ),
    },
    {
      name: "Tessera",
      type: "font-serif text-[25px] tracking-[-0.03em]",
      tones: ["#0a7cff", "#5fd0ff"],
      mark: (
        <>
          <path d="M2 2h9v9H2zM13 13h9v9h-9z" style={a} />
          <path d="M13 11a9 9 0 0 1 9-9v9zM11 13a9 9 0 0 1-9 9v-9z" style={b} />
        </>
      ),
    },
    {
      name: "HALDEN",
      type: "text-[17px] font-bold tracking-[0.14em]",
      tones: ["#e11d48", "#ff8fa3"],
      mark: (
        <>
          <path d="M2 2h6v20H2zM16 2h6v20h-6z" style={a} />
          <path d="m8 15 8-8v4l-8 8z" style={b} />
        </>
      ),
    },
  ],
  [
    {
      name: "lumera",
      type: "font-light text-[25px] tracking-[-0.02em]",
      tones: ["#ff9d00", "#ff3d77"],
      mark: (
        <>
          <path d="M2 11a10 10 0 0 1 20 0z" style={a} />
          <path d="M4 13.5h16v2.4H4zM7 18.2h10v2.4H7z" style={b} />
        </>
      ),
    },
    {
      name: "Parcelry",
      type: "font-semibold tracking-[-0.03em]",
      tones: ["#00a870", "#7be7b4"],
      mark: (
        <>
          <path d="m12 1.5 9.3 5.2L12 12 2.7 6.7z" style={b} />
          <path
            d="M2 8.4 11.2 13.6V23L2 17.8zM22 8.4 12.8 13.6V23l9.2-5.2z"
            style={a}
          />
        </>
      ),
    },
    {
      name: "Quillon",
      type: "font-serif text-[25px] italic tracking-[-0.03em]",
      tones: ["#1d4ed8", "#ff6b4a"],
      mark: (
        <>
          <path
            fillRule="evenodd"
            d="M11 1a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10"
            style={a}
          />
          <path d="m12 12 11 11h-7l-6-6z" style={b} />
        </>
      ),
    },
    {
      name: "tandem",
      type: "font-bold tracking-[-0.05em]",
      tones: ["#c026d3", "#ff7ac6"],
      mark: (
        <>
          <rect x="1" y="1" width="10" height="16" rx="5" style={a} />
          <rect x="13" y="7" width="10" height="16" rx="5" style={b} />
        </>
      ),
    },
  ],
  [
    {
      name: "Vantry",
      type: "font-semibold tracking-[-0.04em]",
      tones: ["#0891b2", "#67e8f9"],
      mark: (
        <>
          <path d="M1 3h7l4 18z" style={b} />
          <path d="M23 3h-7l-4 18z" style={a} />
        </>
      ),
    },
    {
      name: "solstead",
      type: "font-mono text-[18px] font-medium tracking-[-0.04em]",
      tones: ["#f59e0b", "#fbbf24"],
      mark: (
        <>
          <path d="m12 .5 11.5 11.5L12 23.5.5 12z" style={b} />
          <path d="M5.5 14.5a6.5 6.5 0 0 1 13 0L12 21z" style={a} />
        </>
      ),
    },
    {
      name: "Brackish",
      type: "font-medium tracking-[-0.03em]",
      tones: ["#2563eb", "#38d6c4"],
      mark: (
        <>
          <path d="M1 5q5.5-5 11 0t11 0v4q-5.5 5-11 0T1 9z" style={b} />
          <path d="M1 14q5.5-5 11 0t11 0v4q-5.5 5-11 0t-11 0z" style={a} />
        </>
      ),
    },
    {
      name: "Monogrove",
      type: "font-serif text-[22px] tracking-[-0.04em]",
      tones: ["#15803d", "#a3d977"],
      mark: (
        <>
          <path d="M12 1a7.5 7.5 0 0 1 0 15 7.5 7.5 0 0 1 0-15" style={b} />
          <path
            d="M12 8c5 0 9 3.2 9 7.5S17.5 23 12 23s-9-3.2-9-7.5S7 8 12 8"
            style={a}
          />
        </>
      ),
    },
  ],
]

/** Red bends most and blue least, which leaves a thin prism at the rim. */
const channels = [
  { spread: 1, matrix: "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" },
  { spread: 0.94, matrix: "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" },
  { spread: 0.88, matrix: "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" },
]

const LENS = 212
const ZOOM = 1.6
const FIELD = Math.round(LENS * ZOOM)

/** Bends the rim until it meets the wall outside, so the glass has no seam. */
function drawRefraction() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = FIELD
  const context = canvas.getContext("2d")
  if (!context) return ""
  const map = context.createImageData(FIELD, FIELD)
  for (let i = 0; i < FIELD * FIELD; i++) {
    const x = (i % FIELD) + 0.5 - FIELD / 2
    const y = Math.floor(i / FIELD) + 0.5 - FIELD / 2
    const r = Math.hypot(x, y) || 1
    const bend = Math.min(1, r / (LENS / 2)) ** 5 * 127
    map.data.set([128 + (x / r) * bend, 128 + (y / r) * bend, 0, 255], i * 4)
  }
  context.putImageData(map, 0, 0)
  return canvas.toDataURL()
}

function Wall({ lit = false }: { lit?: boolean }) {
  return (
    <div className="flex h-full flex-col justify-between py-1">
      {rows.map((row, i) => (
        <Marquee
          key={row[0].name}
          reverse={i === 1}
          className="p-0 [--gap:48px]"
          style={{ "--duration": `${[30, 36, 33][i]}s` } as CSSProperties}
        >
          {row.map(({ name, type, tones, mark }) => (
            <div
              key={name}
              style={
                lit
                  ? ({ "--a": tones[0], "--b": tones[1] } as CSSProperties)
                  : undefined
              }
              className={cn(
                "flex h-14 items-center gap-2.5 text-[24px] whitespace-nowrap",
                lit
                  ? "text-foreground"
                  : "text-zinc-400 [--a:#a1a1aa] [--b:#d4d4d8] dark:text-zinc-600 dark:[--a:#52525b] dark:[--b:#3f3f46]"
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-[30px]"
                aria-hidden="true"
              >
                {mark}
              </svg>
              <span className={type}>{name}</span>
            </div>
          ))}
        </Marquee>
      ))}
    </div>
  )
}

export default function MarqueeLens() {
  const stage = useRef<HTMLDivElement>(null)
  const glass = useRef<HTMLDivElement>(null)
  const pacing = useRef<AnimationPlaybackControls>(null)
  const still = useReducedMotion() ?? false
  const filter = useId()
  const [refraction, setRefraction] = useState("")
  const spring = { stiffness: 260, damping: 28, mass: 0.7 }
  const x = useSpring(0.5, spring)
  const y = useSpring(0.5, spring)

  useMotionValueEvent(x, "change", (value) =>
    glass.current?.style.setProperty("--x", `${value}`)
  )
  useMotionValueEvent(y, "change", (value) =>
    glass.current?.style.setProperty("--y", `${value}`)
  )

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRefraction(drawRefraction()))
    return () => cancelAnimationFrame(frame)
  }, [])

  function move(nextX: number, nextY: number) {
    const [toX, toY] = [nextX, nextY].map((v) => Math.min(1, Math.max(0, v)))
    if (still) {
      x.jump(toX)
      y.jump(toY)
    } else {
      x.set(toX)
      y.set(toY)
    }
  }

  // Every track gets the same rate in the same frame, so both walls stay aligned.
  function pace(rate: number) {
    const tracks = stage.current?.getAnimations({ subtree: true }) ?? []
    pacing.current?.stop()
    pacing.current = animate(tracks[0]?.playbackRate ?? 1, rate, {
      duration: 0.6,
      onUpdate: (value) => {
        for (const track of tracks) track.playbackRate = value
      },
    })
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    move(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height
    )
  }

  function rest() {
    move(0.5, 0.5)
    pace(1)
  }

  return (
    <div className="w-full max-w-3xl">
      <p className="text-muted-foreground mb-5 text-center text-[15px] tracking-[-0.01em]">
        Trusted by 4,000 teams, from first commit to IPO
      </p>
      <div
        ref={stage}
        onPointerEnter={() => pace(0.35)}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={rest}
        className="@container-[size] relative h-[272px] touch-pan-y select-none"
      >
        <div className="h-full mask-x-from-80% mask-x-to-100%">
          <Wall />
        </div>
        <div
          ref={glass}
          style={
            {
              "--x": 0.5,
              "--y": 0.5,
              width: LENS,
              height: LENS,
              transform: `translate(calc(var(--x) * 100cqw - 50%), calc(var(--y) * 100cqh - 50%))`,
            } as CSSProperties
          }
          className="pointer-events-none absolute top-0 left-0 rounded-full shadow-[0_2px_4px_#0000001f,0_18px_32px_-10px_#0000004d,0_40px_60px_-20px_#00000040] will-change-transform dark:shadow-[0_2px_6px_#000,0_24px_48px_-8px_#000]"
        >
          <input
            type="range"
            aria-label="Move the lens across the customer logos"
            defaultValue={50}
            onFocus={() => pace(0.35)}
            onBlur={rest}
            onChange={(event) =>
              move(Number(event.target.value) / 100, y.get())
            }
            className="peer sr-only"
          />
          <div
            aria-hidden="true"
            className="bg-background absolute inset-0 overflow-hidden rounded-full dark:bg-[#131316]"
          >
            <div
              className="bg-background absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden dark:bg-[#131316]"
              style={{
                width: FIELD,
                height: FIELD,
                filter: refraction ? `url(#${filter})` : undefined,
              }}
            >
              <div
                className="h-[100cqh] w-[100cqw] origin-top-left"
                style={{
                  transform: `translate(calc(${FIELD / 2}px - var(--x) * ${ZOOM * 100}cqw), calc(${FIELD / 2}px - var(--y) * ${ZOOM * 100}cqh)) scale(${ZOOM})`,
                }}
              >
                <Wall lit />
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,transparent_62%,#ffffff40_67%,#0000001f_71%),radial-gradient(60%_34%_at_38%_10%,#ffffffb3,transparent)] shadow-[inset_0_0_0_1px_#ffffffb3,inset_0_1px_3px_1px_#fff,inset_0_-10px_22px_-6px_#0000002e,inset_0_0_14px_#00000026] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-500 dark:bg-[radial-gradient(circle_at_50%_50%,transparent_60%,#ffffff14_68%,#ffffff05_71%),radial-gradient(60%_30%_at_38%_8%,#ffffff38,transparent)] dark:shadow-[inset_0_0_0_1px_#ffffff2e,inset_0_1.5px_2px_#ffffff80,inset_0_-1px_2px_#ffffff40,inset_0_-14px_26px_-8px_#ffffff1f]"
          />
          <svg aria-hidden="true" className="absolute size-0">
            <filter
              id={filter}
              x="0"
              y="0"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage href={refraction || undefined} result="map" />
              {channels.map(({ matrix, spread }) => (
                <Fragment key={matrix}>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={LENS * (ZOOM - 1) * spread}
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                  <feColorMatrix values={matrix} result={`c${spread}`} />
                </Fragment>
              ))}
              <feBlend in="c1" in2="c0.94" mode="screen" />
              <feBlend in2="c0.88" mode="screen" />
            </filter>
          </svg>
        </div>
      </div>
    </div>
  )
}
