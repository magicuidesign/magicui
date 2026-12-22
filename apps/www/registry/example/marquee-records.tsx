"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

interface Album {
  title: string
  artist: string
  length: string
  /** Colours that flood the scene, from the wall to the floor. */
  scene: [string, string, string]
  ink?: "dark"
  art: ReactNode
}

const albums: Album[] = [
  {
    title: "Low Tide Radio",
    artist: "Mara Vell",
    length: "11 songs, 42 min",
    scene: ["#ffb07c", "#e8645a", "#5b2150"],
    art: (
      <>
        <linearGradient id="tide-sky" x2="0" y2="1">
          <stop stopColor="#f2545b" />
          <stop offset=".6" stopColor="#ffc48a" />
        </linearGradient>
        <linearGradient id="tide-sun" x2="0" y2="1">
          <stop stopColor="#fff3cf" />
          <stop offset="1" stopColor="#ff8f5e" />
        </linearGradient>
        <path fill="url(#tide-sky)" d="M0 0h200v200H0z" />
        <circle cx="100" cy="96" r="54" fill="url(#tide-sun)" />
        {["#e0606a", "#b23f66", "#7c2a5e", "#491c4d", "#250f33"].map(
          (fill, i) => (
            <path
              key={fill}
              fill={fill}
              d={`M0 ${104 + i * 20}q25-${14 - i} 50 0t50 0 50 0 50 0V200H0z`}
              transform={`translate(${i % 2 ? -18 : 0}) scale(1.1 1)`}
            />
          )
        )}
      </>
    ),
  },
  {
    title: "Second Weather",
    artist: "Juno Arrow",
    length: "8 songs, 36 min",
    scene: ["#3f63ff", "#1a34d6", "#070f52"],
    art: (
      <>
        <path fill="#1f3dff" d="M0 0h200v200H0z" />
        {[70, 130].map((x) => (
          <g key={x} fill="none" stroke="#eef1ff" strokeWidth="2.2">
            {Array.from({ length: 22 }, (_, i) => (
              <circle key={i} cx={x} cy="106" r={4 + i * 5.6} />
            ))}
          </g>
        ))}
      </>
    ),
  },
  {
    title: "Paper Suns",
    artist: "Ines Okoro",
    length: "10 songs, 39 min",
    scene: ["#fbf3df", "#f3dcae", "#e2a86f"],
    ink: "dark",
    art: (
      <>
        <path fill="#f8f0dc" d="M0 0h200v200H0z" />
        <g style={{ mixBlendMode: "multiply" }}>
          <circle cx="78" cy="84" r="50" fill="#f6402d" />
        </g>
        <g style={{ mixBlendMode: "multiply" }}>
          <circle cx="128" cy="96" r="50" fill="#ffc21f" />
        </g>
        <g style={{ mixBlendMode: "multiply" }}>
          <circle cx="94" cy="132" r="50" fill="#2f7fe0" />
        </g>
      </>
    ),
  },
  {
    title: "Static Bloom",
    artist: "Veda Rae",
    length: "12 songs, 47 min",
    scene: ["#c04bff", "#6a1fc4", "#1b0740"],
    art: (
      <>
        <radialGradient id="bloom" cy="1" r="1">
          <stop stopColor="#ffe3a6" />
          <stop offset=".35" stopColor="#ff4f9a" />
          <stop offset="1" stopColor="#5a19d6" />
        </radialGradient>
        <path fill="#14052e" d="M0 0h200v200H0z" />
        {[
          [16, 92, 0.75],
          [11, 62, 0.9],
        ].map(([count, height, opacity]) =>
          Array.from({ length: count }, (_, i) => (
            <ellipse
              key={`${count}-${i}`}
              cx="100"
              cy={104 - height / 2}
              rx={height / 5}
              ry={height / 2}
              fill="url(#bloom)"
              opacity={opacity}
              style={{ mixBlendMode: "screen" }}
              transform={`rotate(${(i * 360) / count} 100 104)`}
            />
          ))
        )}
        <circle cx="100" cy="104" r="9" fill="#fff0c4" />
      </>
    ),
  },
  {
    title: "Slow Machines",
    artist: "Kit Harlow",
    length: "9 songs, 41 min",
    scene: ["#ff7a33", "#f04e12", "#571803"],
    art: (
      <>
        <path fill="#f4ede1" d="M0 0h200v200H0z" />
        {[
          "0#161412",
          "1#ff5a1f",
          "2#161412",
          "3#f7a8b8",
          "1#f7a8b8",
          "3#161412",
          "0#ff5a1f",
          "2#1c6b57",
          "2#ff5a1f",
          "0#1c6b57",
          "3#f7a8b8",
          "1#161412",
          "3#161412",
          "2#f7a8b8",
          "1#161412",
          "0#ff5a1f",
        ].map((tile, i) => (
          <path
            key={i}
            d="M0 0h50a50 50 0 0 1-50 50z"
            fill={tile.slice(1)}
            transform={`translate(${(i % 4) * 50} ${Math.floor(i / 4) * 50}) rotate(${Number(tile[0]) * 90} 25 25)`}
          />
        ))}
      </>
    ),
  },
  {
    title: "Night Ferry",
    artist: "Adem & Lio",
    length: "7 songs, 33 min",
    scene: ["#2b4a68", "#12263d", "#040a14"],
    art: (
      <>
        <linearGradient id="ferry-sky" x2="0" y2="1">
          <stop stopColor="#050b18" />
          <stop offset="1" stopColor="#28506f" />
        </linearGradient>
        <path fill="url(#ferry-sky)" d="M0 0h200v118H0z" />
        <path fill="#081321" d="M0 118h200v82H0z" />
        <circle cx="138" cy="62" r="25" fill="#fdf0cf" />
        {Array.from({ length: 13 }, (_, i) => (
          <rect
            key={i}
            x={138 - (30 - i * 1.3) + Math.sin(i * 2.1) * 6}
            y={122 + i * 5.8}
            width={60 - i * 2.6}
            height={3 - i * 0.12}
            rx="1.5"
            fill="#fdf0cf"
            opacity={0.95 - i * 0.065}
          />
        ))}
        <path
          fill="#02060d"
          d="M24 110h62l-7 10H31zM36 102h34v8H36zM54 94h6v8h-6z"
        />
        <path
          stroke="#ffc861"
          strokeWidth="2.5"
          strokeDasharray="3 3"
          d="M39 106h28"
        />
      </>
    ),
  },
  {
    title: "Glasshouse",
    artist: "Nilo Park",
    length: "10 songs, 44 min",
    scene: ["#a9e36b", "#2f9a5b", "#062f26"],
    art: (
      <>
        <linearGradient id="flute">
          <stop stopColor="#fbffd6" />
          <stop offset=".35" stopColor="#a6e84f" />
          <stop offset=".75" stopColor="#1c9257" />
          <stop offset="1" stopColor="#053b2e" />
        </linearGradient>
        <path fill="#0a4b39" d="M0 0h200v200H0z" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect
            key={i}
            x={i * 20}
            y={100 - 92 * Math.sin(((i + 0.8) / 10.5) * Math.PI)}
            width="20"
            height="200"
            fill="url(#flute)"
          />
        ))}
      </>
    ),
  },
  {
    title: "Soft Errors",
    artist: "Oda Lind",
    length: "13 songs, 51 min",
    scene: ["#ffc9dc", "#ff8fb4", "#9c3c86"],
    ink: "dark",
    art: (
      <>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="20" />
        </filter>
        <path fill="#ffd3e0" d="M0 0h200v200H0z" />
        <g filter="url(#soft)">
          <circle cx="40" cy="40" r="55" fill="#8fd3ff" />
          <circle cx="165" cy="60" r="50" fill="#ff6aa2" />
          <circle cx="60" cy="170" r="60" fill="#ff9a5a" />
          <circle cx="160" cy="170" r="45" fill="#a77bff" />
        </g>
        <path fill="#fff" d="M60 98h80v4H60z" />
      </>
    ),
  },
]

const SLOT = 104
const SLEEVE = 184
const LOOP = SLOT * albums.length
const SPEED = 34
/** The album that faces the viewer first. */
const FIRST = 4

const wrap = (value: number) => ((value % LOOP) + LOOP) % LOOP

/** Moves the marquee and turns each sleeve by its distance from the centre. */
function createShelf(
  stage: HTMLElement,
  still: boolean,
  onCenter: (index: number) => void
) {
  const tracks = [
    ...stage.querySelectorAll("[data-slot=record]:first-child"),
  ].flatMap((slot) => slot.parentElement?.getAnimations() ?? [])
  let centered = -1

  const slots = [...stage.querySelectorAll<HTMLElement>("[data-slot=record]")]
  let offset = wrap((FIRST + 0.5) * SLOT - stage.clientWidth / 2)
  let speed = still ? 0 : SPEED
  let open = 0
  let target: number | null = null
  let opened = false

  function frame(dt: number) {
    const follow = still ? 1 : 1 - Math.exp(-dt * 6)
    if (target === null) {
      speed += ((still ? 0 : SPEED) - speed) * follow * 0.4
      // Drifts slowly while a sleeve faces the viewer, faster between two.
      const phase = (offset + stage.clientWidth / 2) / SLOT
      offset = wrap(
        offset + speed * dt * (1 + 0.8 * Math.cos(phase * Math.PI * 2))
      )
    } else {
      speed = 0
      offset += (target - offset) * follow
    }
    open += (Number(opened) - open) * follow

    for (const track of tracks) {
      const { duration } = track.effect?.getComputedTiming() ?? {}
      track.currentTime = (wrap(offset) / LOOP) * Number(duration)
    }
    const middle = (wrap(offset) + stage.clientWidth / 2) / SLOT
    const facing = Math.floor(middle) % albums.length
    if (facing !== centered) {
      centered = facing
      onCenter(facing)
    }
    const roomy = Math.min(1, stage.clientWidth / 640)
    for (const [i, slot] of slots.entries()) {
      const far = i + 0.5 - middle
      const turn = Math.sin((Math.min(1, Math.max(-1, far)) * Math.PI) / 2)
      const near = 1 - Math.abs(turn)
      slot.style.zIndex = `${100 - Math.round(Math.abs(far) * 10)}`
      slot.style.setProperty("--open", `${(near * open).toFixed(3)}`)
      slot.style.setProperty("--shade", `${(Math.abs(turn) * 0.35).toFixed(3)}`)
      slot.style.setProperty(
        "--pose",
        `perspective(900px) translate3d(${turn * (56 + open * (far > 0 ? 112 : 66)) - near * open * 26}px,0,${near * (50 + open * 170 * roomy) - 70}px) rotateY(${turn * -58}deg)`
      )
    }
  }

  return {
    frame,
    center(index: number) {
      const base = (index + 0.5) * SLOT - stage.clientWidth / 2
      target = base + Math.round((offset - base) / LOOP) * LOOP
    },
    open(next: boolean) {
      opened = next
    },
    release() {
      if (target !== null) offset = wrap(offset)
      target = null
    },
  }
}

function Sleeve({ album }: { album: Album }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="block size-full">
      {album.art}
    </svg>
  )
}

export default function MarqueeRecords() {
  const stage = useRef<HTMLDivElement>(null)
  const shelf = useRef<ReturnType<typeof createShelf>>(null)
  const still = useReducedMotion() ?? false
  const [selected, setSelected] = useState<number | null>(null)
  const [facing, setFacing] = useState(FIRST)
  const [focused, setFocused] = useState<number | null>(null)
  const album = selected === null ? null : albums[selected]
  const caption = album ?? albums[facing]

  useEffect(() => {
    if (!stage.current) return
    const current = createShelf(stage.current, still, setFacing)
    shelf.current = current
    // Copies are hidden from screen readers, so the Tab key must skip them too.
    for (const button of stage.current.querySelectorAll<HTMLElement>(
      "[aria-hidden=true] button"
    )) {
      button.tabIndex = -1
    }
    let request = 0
    let last = 0
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      current.frame(Math.min(0.05, (now - last) / 1000))
      last = now
    }
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(request)
      if (entries.at(-1)?.isIntersecting) request = requestAnimationFrame(loop)
    })
    observer.observe(stage.current)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
    }
  }, [still])

  function select(index: number | null) {
    setSelected(index)
    shelf.current?.open(index !== null)
    if (index === null) shelf.current?.release()
    else shelf.current?.center(index)
  }

  return (
    <section
      aria-label="New releases"
      onKeyDown={(event) => event.key === "Escape" && select(null)}
      className="relative isolate h-[436px] w-full max-w-[736px] overflow-hidden rounded-[24px] bg-[linear-gradient(#f6f6f7,#ececee_66%,#dcdce0_66.2%,#f4f4f5)] shadow-[inset_0_0_0_1px_#0000000d] dark:bg-[linear-gradient(#1b1b1e,#121214_66%,#0a0a0b_66.2%,#151517)] dark:shadow-[inset_0_0_0_1px_#ffffff14]"
    >
      {albums.map(({ title, scene: [wall, low, floor] }) => (
        <div
          key={title}
          aria-hidden="true"
          style={{
            background: `radial-gradient(70% 60% at 50% 38%, ${wall}, transparent), linear-gradient(${low}, color-mix(in oklab, ${low}, ${floor} 35%) 66%, color-mix(in oklab, ${low}, ${floor} 75%) 66.2%, ${floor})`,
          }}
          className={cn(
            "absolute inset-0 -z-10 opacity-0 transition-opacity duration-700",
            album?.title === title && "opacity-100"
          )}
        />
      ))}

      <div
        className={cn(
          "absolute inset-x-6 top-5 flex justify-between text-[15px] font-medium tracking-[-0.01em] transition-colors duration-500",
          album && (album.ink ? "text-black/80" : "text-white/90")
        )}
      >
        <span>New releases</span>
        <span className="opacity-60">Friday</span>
      </div>

      <div ref={stage} className="absolute inset-0">
        <Marquee
          repeat={3}
          style={{ "--duration": `${LOOP / SPEED}s` } as CSSProperties}
          className="*:animate-marquee! h-full items-start overflow-clip p-0 pt-[82px] [--gap:0px] *:[animation-play-state:paused]!"
        >
          {albums.map((item, i) => (
            <button
              key={item.title}
              type="button"
              data-slot="record"
              aria-pressed={selected === i}
              aria-label={`${item.title} by ${item.artist}`}
              onClick={() => select(selected === i ? null : i)}
              onFocus={(event) => {
                if (event.target.matches(":focus-visible")) {
                  shelf.current?.center(i)
                  setFocused(i)
                }
              }}
              onBlur={() => {
                setFocused(null)
                if (selected === null) shelf.current?.release()
              }}
              style={{ width: SLOT, height: SLEEVE }}
              className="relative cursor-pointer outline-none"
            >
              <span
                style={{ width: SLEEVE, height: SLEEVE }}
                className="absolute top-0 left-1/2 -ml-[92px] block [transform:var(--pose)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-[3px] block translate-x-[calc(var(--open,0)*44%)] rounded-full opacity-[min(1,calc(var(--open,0)*4))]"
                >
                  <span className="block size-full rounded-full bg-[repeating-radial-gradient(circle,#1b1b1d_0_1px,#0c0c0d_1px_2.5px)] shadow-[0_6px_16px_#0006] motion-safe:animate-[spin_6s_linear_infinite]">
                    <span
                      className="absolute inset-[34%] rounded-full shadow-[0_0_0_2px_#0c0c0d]"
                      style={{
                        background: `linear-gradient(120deg, ${item.scene[0]} 50%, ${item.scene[1]} 50%)`,
                      }}
                    />
                    <span className="absolute inset-[48%] rounded-full bg-[#0c0c0d]" />
                  </span>
                  <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_20deg,transparent_4%,#ffffff40_10%,transparent_17%_53%,#ffffff33_60%,transparent_67%)]" />
                </span>
                <span
                  className={cn(
                    "absolute inset-0 block overflow-hidden rounded-[3px] shadow-[0_10px_24px_-6px_#00000073]",
                    // The copy at the center can differ from the one with focus.
                    focused === i &&
                      "outline-3 outline-offset-3 outline-current"
                  )}
                >
                  <Sleeve album={item} />
                  <span className="absolute inset-0 rounded-[3px] bg-[linear-gradient(100deg,#ffffff40,#ffffff00_6%,#ffffff1f_40%,#ffffff00_60%)] shadow-[inset_0_0_0_1px_#ffffff26]" />
                  <span className="absolute inset-0 bg-black opacity-(--shade)" />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-[calc(100%+3px)] block h-full -scale-y-100 overflow-hidden rounded-[3px] [mask-image:linear-gradient(transparent_52%,#000)] opacity-35"
                >
                  <Sleeve album={item} />
                </span>
              </span>
            </button>
          ))}
        </Marquee>
      </div>

      <div
        aria-live={album ? "polite" : "off"}
        className={cn(
          "pointer-events-none absolute inset-x-6 bottom-6 z-10 text-center transition-colors duration-500",
          album && (album.ink ? "text-black/85" : "text-white")
        )}
      >
        <motion.div
          key={caption.title}
          initial={{ opacity: 0, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-[26px] leading-8 font-semibold tracking-[-0.035em]">
            {caption.title}
          </p>
          <p className="text-[14px] opacity-70">
            {caption.artist}, {caption.length}
          </p>
        </motion.div>
      </div>
    </section>
  )
}
