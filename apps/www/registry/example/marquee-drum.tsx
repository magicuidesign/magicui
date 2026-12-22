"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { Marquee } from "@/registry/magicui/marquee"

const audiences = [
  {
    word: "marketplaces",
    accent: "#6a5cff",
    line: "Split one payment between many sellers, and pay each of them in their own currency.",
  },
  {
    word: "clinics",
    accent: "#0c9d8c",
    line: "Take a deposit at booking, and keep patient details out of your accounts.",
  },
  {
    word: "studios",
    accent: "#f0416c",
    line: "Sell classes, packs and memberships from one page that members already know.",
  },
  {
    word: "landlords",
    accent: "#cc7a00",
    line: "Collect rent by bank transfer, with reminders that send themselves.",
  },
  {
    word: "festivals",
    accent: "#c43bd2",
    line: "Sell 10,000 tickets in a minute, then take taps at the gate all weekend.",
  },
  {
    word: "farm shops",
    accent: "#3f9a2c",
    line: "Take cards beside the field, even on the days when there is no signal.",
  },
  {
    word: "charities",
    accent: "#e8512a",
    line: "Accept a gift in 30 seconds, and send the tax receipt right after it.",
  },
  {
    word: "agencies",
    accent: "#2175f3",
    line: "Turn a signed quote into an invoice, and that invoice into a paid one.",
  },
]

const COUNT = audiences.length
const REST = 2.4

const wrap = (value: number, size: number) => ((value % size) + size) % size

/** Turns the flat marquee into a cylinder and gives it weight. */
function createDrum(
  stage: HTMLElement,
  still: boolean,
  onSettle: (index: number) => void
) {
  const slots = [...stage.querySelectorAll<HTMLElement>("[data-slot=word]")]
  const tracks = [
    ...stage.querySelectorAll("[data-slot=word]:first-child"),
  ].flatMap((slot) => slot.parentElement?.getAnimations() ?? [])
  let [position, velocity, target, idle] = [0, 0, 0, 0]
  let drag: { y: number; from: number; moved: boolean } | null = null
  let shown = 0
  let held = false

  const radius = () => stage.clientHeight / 2
  const pitch = () => slots[0].offsetHeight

  function move(dt: number) {
    if (drag) return
    if (still) {
      position = target
      velocity = 0
      return
    }
    idle += dt
    if (idle > REST && !held) {
      target += 1
      idle = 0
    }
    velocity += (70 * (target - position) - 12.5 * velocity) * dt
    position += velocity * dt
  }

  return {
    frame(dt: number) {
      const steps = Math.max(1, Math.ceil(dt / 0.008))
      for (let i = 0; i < steps; i++) move(dt / steps)

      const item = pitch()
      const middle = radius()
      const loop = item * COUNT
      const offset = wrap((position + 0.5) * item - middle, loop)
      for (const track of tracks) {
        const { duration } = track.effect?.getComputedTiming() ?? {}
        track.currentTime = (offset / loop) * Number(duration)
      }
      for (const [i, slot] of slots.entries()) {
        const flat = (i + 0.5) * item - offset - middle
        const angle = flat / (middle * 0.94)
        const hidden = Math.abs(angle) > Math.PI / 2
        slot.style.visibility = hidden ? "hidden" : "visible"
        if (hidden) continue
        const depth = Math.cos(angle)
        const scale = 900 / (900 + middle * (1 - depth))
        const rise = Math.sin(angle) * middle * 0.94 * scale
        const near = Math.max(0, 1 - Math.abs(flat / item) * 1.4)
        slot.style.transform = `translateY(${rise - flat}px) scale(${scale}) perspective(900px) rotateX(${-angle}rad)`
        slot.style.opacity = `${near + (1 - near) * 0.5 * depth ** 1.3}`
        slot.style.setProperty("--near", `${near * 100}%`)
      }

      const index = wrap(Math.round(position), COUNT)
      if (index !== shown && Math.abs(velocity) < 3.5) {
        shown = index
        onSettle(index)
      }
    },
    turn(by: number) {
      target = Math.round(target) + by
      idle = 0
    },
    hold(next: boolean) {
      held = next
      idle = 0
    },
    grab(y: number) {
      drag = { y, from: position, moved: false }
      velocity = 0
    },
    pull(y: number, seconds: number) {
      if (!drag) return
      if (Math.abs(y - drag.y) > 4) drag.moved = true
      if (!drag.moved) return
      const next = drag.from - (y - drag.y) / pitch()
      velocity =
        velocity * 0.6 + ((next - position) / Math.max(seconds, 0.004)) * 0.4
      position = next
    },
    /** A flick keeps its speed and lands on a word. A tap rolls to that word. */
    drop(fromMiddle: number, paused: boolean) {
      if (!drag) return
      if (paused) velocity = 0
      const reach = Math.min(1, Math.max(-1, fromMiddle / (radius() * 0.94)))
      target = drag.moved
        ? Math.round(position + velocity * 0.32)
        : Math.round(position + (Math.asin(reach) * radius() * 0.94) / pitch())
      drag = null
      idle = 0
    },
  }
}

export default function MarqueeDrum() {
  const stage = useRef<HTMLDivElement>(null)
  const drum = useRef<ReturnType<typeof createDrum>>(null)
  const stamp = useRef(0)
  const still = useReducedMotion() ?? false
  const [active, setActive] = useState(0)
  const { word, accent, line } = audiences[active]

  useEffect(() => {
    if (!stage.current) return
    const current = createDrum(stage.current, still, setActive)
    drum.current = current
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

  function release(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    // A pause before release means that there is no flick.
    const paused = event.timeStamp - stamp.current > 80
    drum.current?.drop(event.clientY - box.top - box.height / 2, paused)
  }

  return (
    <div className="@container w-full max-w-[736px]">
      <section
        style={{ "--accent": accent } as CSSProperties}
        onPointerEnter={() => drum.current?.hold(true)}
        onPointerLeave={() => drum.current?.hold(false)}
        onFocus={() => drum.current?.hold(true)}
        onBlur={() => drum.current?.hold(false)}
        className="relative isolate flex flex-col @lg:h-[400px] @lg:flex-row"
      >
        <div
          aria-hidden="true"
          className="absolute top-[160px] right-0 -z-10 h-[300px] w-2/3 -translate-y-1/2 bg-[radial-gradient(closest-side,var(--accent),transparent)] opacity-14 transition-colors duration-700 @lg:top-1/2 dark:opacity-22"
        />
        <div className="contents @lg:relative @lg:block @lg:w-[278px] @lg:shrink-0 @2xl:w-[338px]">
          <h2 className="text-[40px] leading-[52px] font-semibold tracking-[-0.055em] whitespace-nowrap @lg:absolute @lg:top-1/2 @lg:-translate-y-1/2 @lg:text-[46px] @lg:leading-[56px] @2xl:text-[56px] @2xl:leading-[66px]">
            Payments for
            <span className="sr-only" aria-live="off">
              {" "}
              {word}
            </span>
          </h2>
          <div className="order-last mt-3 @lg:absolute @lg:top-[calc(50%+48px)] @lg:mt-0 @lg:w-[258px] @2xl:w-[290px]">
            <motion.p
              key={word}
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="text-muted-foreground h-[72px] text-[16px] leading-6 tracking-[-0.01em] text-pretty"
            >
              {line}
            </motion.p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                className="flex h-10 items-center gap-1.5 rounded-full bg-(--accent) pr-3.5 pl-4 text-[14px] font-medium whitespace-nowrap text-white transition-[background-color,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) active:scale-[.98]"
              >
                Open an account
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              {[
                { label: "Previous", by: -1, Icon: ChevronUp },
                { label: "Next", by: 1, Icon: ChevronDown },
              ].map(({ label, by, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`${label} business type`}
                  onClick={() => drum.current?.turn(by)}
                  className="text-foreground grid size-10 place-items-center rounded-full bg-black/5 transition-[background-color,scale] hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) active:scale-95 dark:bg-white/10 dark:hover:bg-white/15"
                >
                  <Icon size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div
          ref={stage}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            stamp.current = event.timeStamp
            drum.current?.grab(event.clientY)
          }}
          onPointerMove={(event) => {
            drum.current?.pull(
              event.clientY,
              (event.timeStamp - stamp.current) / 1000
            )
            stamp.current = event.timeStamp
          }}
          onPointerUp={release}
          onPointerCancel={release}
          className="relative h-[210px] cursor-grab touch-none select-none active:cursor-grabbing @lg:h-full @lg:flex-1"
        >
          <Marquee
            vertical
            repeat={3}
            className="*:animate-marquee-vertical! h-full p-0 [--duration:20s] [--gap:0px] *:[animation-play-state:paused]!"
          >
            {audiences.map((item) => (
              <div
                key={item.word}
                data-slot="word"
                style={
                  {
                    "--tone": item.accent,
                    color:
                      "color-mix(in oklab, var(--tone) var(--near, 0%), var(--foreground))",
                  } as CSSProperties
                }
                className="h-[52px] text-[40px] leading-[52px] font-semibold tracking-[-0.055em] whitespace-nowrap will-change-transform @lg:h-[56px] @lg:text-[46px] @lg:leading-[56px] @2xl:h-[66px] @2xl:text-[56px] @2xl:leading-[66px]"
              >
                {item.word}
              </div>
            ))}
          </Marquee>
        </div>
      </section>
    </div>
  )
}
