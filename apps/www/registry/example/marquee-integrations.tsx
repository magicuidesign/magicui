"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import {
  IconBrandAirtable,
  IconBrandAsana,
  IconBrandDiscord,
  IconBrandDropbox,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandGoogleDrive,
  IconBrandNotion,
  IconBrandSlack,
  IconBrandStripe,
  IconBrandTrello,
  IconBrandZoom,
  IconCheck,
} from "@tabler/icons-react"
import { animate, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

const apps = [
  {
    name: "Slack",
    Icon: IconBrandSlack,
    tone: "#7c2d80",
    line: "Tell the right channel when a deal closes.",
  },
  {
    name: "Stripe",
    Icon: IconBrandStripe,
    tone: "#635bff",
    line: "See every payment next to its customer.",
  },
  {
    name: "Figma",
    Icon: IconBrandFigma,
    tone: "#f2552c",
    line: "Keep each design beside the task it belongs to.",
  },
  {
    name: "GitHub",
    Icon: IconBrandGithub,
    tone: "#24292f",
    line: "Close the task when the pull request merges.",
  },
  {
    name: "Drive",
    Icon: IconBrandGoogleDrive,
    tone: "#1a9c55",
    line: "Find any shared file from the search bar.",
  },
  {
    name: "Discord",
    Icon: IconBrandDiscord,
    tone: "#5865f2",
    line: "Turn a question in your server into a ticket.",
  },
  {
    name: "Notion",
    Icon: IconBrandNotion,
    tone: "#37352f",
    line: "Write once and keep both pages in step.",
  },
  {
    name: "Airtable",
    Icon: IconBrandAirtable,
    tone: "#d9930d",
    line: "Send new rows straight to the team.",
  },
  {
    name: "Zoom",
    Icon: IconBrandZoom,
    tone: "#0b5cff",
    line: "Save the notes before the call ends.",
  },
  {
    name: "Asana",
    Icon: IconBrandAsana,
    tone: "#e8505b",
    line: "Move deadlines in one place, not in two.",
  },
  {
    name: "Dropbox",
    Icon: IconBrandDropbox,
    tone: "#0061fe",
    line: "Attach large files without a second upload.",
  },
  {
    name: "Trello",
    Icon: IconBrandTrello,
    tone: "#0c7bb3",
    line: "Bring your old boards with you.",
  },
]

const COUNT = apps.length
const REST = 2.2

const wrap = (value: number, size: number) => ((value % size) + size) % size

/** Bends the flat marquee into an arch that you can turn. */
function createArch(
  stage: HTMLElement,
  still: boolean,
  onSettle: (index: number) => void
) {
  const slots = [...stage.querySelectorAll<HTMLElement>("[data-slot=app]")]
  const tracks = [
    ...stage.querySelectorAll("[data-slot=app]:first-child"),
  ].flatMap((slot) => slot.parentElement?.getAnimations() ?? [])
  let [position, velocity, target, idle, shown] = [0, 0, 0, 0, 0]
  let drag: { x: number; from: number; moved: boolean } | null = null
  let held = false

  function move(dt: number) {
    if (drag) return
    if (still) {
      position = target
      return
    }
    idle += dt
    if (idle > REST && !held) {
      target += 1
      idle = 0
    }
    velocity += (62 * (target - position) - 12.5 * velocity) * dt
    position += velocity * dt
  }

  return {
    frame(dt: number) {
      const steps = Math.max(1, Math.ceil(dt / 0.008))
      for (let i = 0; i < steps; i++) move(dt / steps)

      const item = slots[0].offsetWidth
      const middle = stage.clientWidth / 2
      const radius = Number.parseFloat(
        getComputedStyle(stage).getPropertyValue("--radius")
      )
      const loop = item * COUNT
      const offset = wrap((position + 0.5) * item - middle, loop)
      for (const track of tracks) {
        const { duration } = track.effect?.getComputedTiming() ?? {}
        track.currentTime = (offset / loop) * Number(duration)
      }
      for (const [i, slot] of slots.entries()) {
        const flat = (i + 0.5) * item - offset - middle
        const steps = flat / item
        // The tile at the top is larger, so its neighbors move aside.
        const angle = (flat + item * 0.24 * Math.tanh(steps * 1.6)) / radius
        const hidden = Math.abs(angle) > 1.45
        slot.style.visibility = hidden ? "hidden" : "visible"
        if (hidden) continue
        const near = Math.exp(-((steps * 1.35) ** 2))
        const x = Math.sin(angle) * radius - flat
        const y = (1 - Math.cos(angle)) * radius
        slot.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad) scale(${0.86 + 0.56 * near})`
        slot.style.zIndex = near > 0.5 ? "1" : "0"
        slot.style.setProperty("--near", near.toFixed(3))
      }

      const index = wrap(Math.round(position), COUNT)
      if (index !== shown && Math.abs(velocity) < 3) {
        shown = index
        onSettle(index)
      }
    },
    /** Turns the short way to an app. */
    show(index: number) {
      const away = wrap(index - Math.round(target), COUNT)
      target = Math.round(target) + (away > COUNT / 2 ? away - COUNT : away)
      idle = 0
    },
    hold(next: boolean) {
      held = next
      idle = 0
    },
    grab(x: number) {
      drag = { x, from: position, moved: false }
      velocity = 0
    },
    pull(x: number, seconds: number) {
      if (!drag) return
      if (Math.abs(x - drag.x) > 4) drag.moved = true
      if (!drag.moved) return
      const next = drag.from - (x - drag.x) / slots[0].offsetWidth
      velocity =
        velocity * 0.6 + ((next - position) / Math.max(seconds, 0.004)) * 0.4
      position = next
    },
    /** A flick keeps its speed. A tap turns the arch to that app. */
    drop(fromMiddle: number, paused: boolean) {
      if (!drag) return
      if (paused) velocity = 0
      target = Math.round(
        drag.moved
          ? position + velocity * 0.3
          : position + (fromMiddle / slots[0].offsetWidth) * 0.92
      )
      drag = null
      idle = 0
    },
  }
}

export default function MarqueeIntegrations() {
  const stage = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const arch = useRef<ReturnType<typeof createArch>>(null)
  const stamp = useRef(0)
  const still = useReducedMotion() ?? false
  const [active, setActive] = useState(0)
  const [connected, setConnected] = useState<string[]>([])
  const { name, tone, line } = apps[active]
  const on = connected.includes(name)

  useEffect(() => {
    if (!stage.current) return
    const current = createArch(stage.current, still, setActive)
    arch.current = current
    let [request, last] = [0, 0]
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

  // Light runs from the connected app along the rail.
  useEffect(() => {
    const line = rail.current
    if (!line) return
    const from = Number(line.style.getPropertyValue("--reach") || 0)
    const run = animate(from, on ? 1 : 0, {
      duration: still ? 0 : on ? 1.1 : 0.35,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (reach) => line.style.setProperty("--reach", String(reach)),
    })
    return () => run.stop()
  }, [on, still])

  function release(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const paused = event.timeStamp - stamp.current > 80
    arch.current?.drop(event.clientX - box.left - box.width / 2, paused)
  }

  const circle =
    "absolute top-[72px] left-1/2 size-[calc(var(--radius)*2px)] -translate-x-1/2 rounded-full border"

  return (
    <div className="@container w-full max-w-[760px]">
      <section
        style={{ "--tone": tone } as CSSProperties}
        onPointerEnter={() => arch.current?.hold(true)}
        onPointerLeave={() => arch.current?.hold(false)}
        onFocus={() => arch.current?.hold(true)}
        onBlur={() => arch.current?.hold(false)}
        className="relative isolate h-[420px] overflow-x-clip [--radius:230] @lg:[--radius:330]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden mask-x-from-55% mask-x-to-86% mask-b-from-40% mask-b-to-72%"
        >
          <div className={cn(circle, "border-black/10 dark:border-white/12")} />
          <div
            ref={rail}
            className={cn(
              circle,
              "border-2 border-(--tone) mask-[conic-gradient(from_calc(var(--reach,0)*-80deg),#000_calc(var(--reach,0)*160deg),#0000_0)] dark:border-[color-mix(in_oklab,var(--tone)_60%,white)]"
            )}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute top-[72px] left-1/2 -z-10 size-[260px] -translate-1/2 bg-[radial-gradient(closest-side,var(--tone),transparent)] opacity-16 transition-colors duration-700 dark:opacity-30"
        />

        <div
          ref={stage}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            stamp.current = event.timeStamp
            arch.current?.grab(event.clientX)
          }}
          onPointerMove={(event) => {
            arch.current?.pull(
              event.clientX,
              (event.timeStamp - stamp.current) / 1000
            )
            stamp.current = event.timeStamp
          }}
          onPointerUp={release}
          onPointerCancel={release}
          className="absolute inset-x-0 top-0 h-[340px] cursor-grab touch-pan-y mask-x-from-80% mask-x-to-100% select-none active:cursor-grabbing"
        >
          <Marquee
            repeat={3}
            className="*:animate-marquee! overflow-visible p-0 pt-[34px] [--duration:20s] [--gap:0px] *:[animation-play-state:paused]!"
          >
            {apps.map((app) => (
              <div
                key={app.name}
                data-slot="app"
                className="relative grid h-[76px] w-[84px] shrink-0 place-items-center will-change-transform @lg:w-[96px]"
              >
                <div
                  style={{ "--app": app.tone } as CSSProperties}
                  className="relative grid size-16 place-items-center rounded-[18px] bg-white text-(--app) shadow-[0_0_0_1px_#00000012,0_6px_16px_-8px_#00000040] dark:bg-[#1b1b1f] dark:text-white dark:shadow-[0_0_0_1px_#ffffff1a]"
                >
                  <span className="absolute inset-0 rounded-[inherit] bg-(--app) opacity-[var(--near,0)] shadow-[inset_0_1px_0_#ffffff40]" />
                  <app.Icon size={36} stroke={1.6} />
                  <app.Icon
                    size={36}
                    stroke={1.6}
                    className="absolute text-white opacity-[var(--near,0)]"
                  />
                  <span
                    className={cn(
                      "absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-[#16a34a] text-white shadow-[0_0_0_2px_var(--background)] transition-[opacity,scale] duration-300",
                      !connected.includes(app.name) && "scale-50 opacity-0"
                    )}
                  >
                    <IconCheck size={13} stroke={3} />
                  </span>
                </div>
              </div>
            ))}
          </Marquee>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-[186px] flex flex-col items-center px-4 text-center">
          <h2 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.045em] @lg:text-[46px]">
            Works with
            <motion.span
              key={name}
              initial={
                still ? false : { opacity: 0, y: 14, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="block text-(--tone) dark:text-[color-mix(in_oklab,var(--tone)_55%,white)]"
            >
              {name}
            </motion.span>
          </h2>
          <motion.p
            key={line}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-muted-foreground mt-3 h-12 max-w-[30ch] text-[16px] leading-6 tracking-[-0.01em] text-balance @lg:h-6 @lg:max-w-none"
          >
            {line}
          </motion.p>
          <button
            type="button"
            aria-pressed={on}
            onClick={() => {
              arch.current?.show(active)
              setConnected(
                on
                  ? connected.filter((item) => item !== name)
                  : [...connected, name]
              )
            }}
            className="bg-foreground text-background pointer-events-auto mt-5 flex h-11 items-center gap-1.5 rounded-full px-5 text-[15px] font-medium transition-[background-color,color,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tone) aria-pressed:bg-[#16a34a] aria-pressed:text-white motion-safe:active:scale-[.97]"
          >
            {on && <IconCheck size={17} stroke={2.4} aria-hidden="true" />}
            {on ? "Connected" : `Connect ${name}`}
          </button>
        </div>
      </section>
    </div>
  )
}
