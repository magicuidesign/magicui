"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/magicui/marquee"

const CODE = "WINTER40"
const messages = [
  "WINTER SALE  ✦  EVERYTHING MUST SNOW  ✦  ",
  "WINTER40 COPIED  ✓  SEE YOU AT CHECKOUT  ✓  ",
]

const NODES = 90
const SPEED = 62
const sale = [255, 62, 28]
const copied = [18, 150, 84]

const wrap = (value: number, size: number) => ((value % size) + size) % size

/** A ribbon that carries the marquee. It is a string with weight and waves. */
function createRibbon(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  still: boolean
) {
  const context = canvas.getContext("2d")
  const height = new Float32Array(NODES)
  const speed = new Float32Array(NODES)
  const rows = [...stage.querySelectorAll<HTMLElement>("[data-row]")].map(
    (row) => ({
      letters: [...row.querySelectorAll<HTMLElement>("[data-letter]")].map(
        (el) => ({ el, home: 0, size: 0 })
      ),
      track: row.children[0] as HTMLElement,
      loop: 1,
    })
  )
  let [time, travel, front, goal, measured] = [0, 0, 0, 0, 0]

  function measure() {
    measured = stage.clientWidth
    for (const row of rows) {
      row.loop = row.track.offsetWidth
      for (const letter of row.letters) {
        letter.size = letter.el.offsetWidth
        letter.home = letter.el.offsetLeft
      }
    }
  }
  document.fonts.ready.then(measure)

  const rest = (x: number) => {
    const u = x / stage.clientWidth
    const size = Math.min(1, stage.clientWidth / 700)
    return (
      stage.clientHeight / 2 +
      size * 30 * Math.sin(u * 5.6 - 0.7 + time * 0.35) +
      size * 10 * Math.sin(u * 11 - time * 0.6) +
      (0.5 - u) * 34 * size
    )
  }
  const at = (x: number) => {
    const u = Math.min(1, Math.max(0, x / stage.clientWidth)) * (NODES - 1)
    const i = Math.min(NODES - 2, Math.floor(u))
    return rest(x) + height[i] + (height[i + 1] - height[i]) * (u - i)
  }
  const slope = (x: number) => (at(x + 9) - at(x - 9)) / 18

  function wave(dt: number) {
    for (let i = 0; i < NODES; i++) {
      const left = height[Math.max(0, i - 1)]
      const right = height[Math.min(NODES - 1, i + 1)]
      const pull = 5200 * (left + right - 2 * height[i])
      speed[i] += (pull - 46 * height[i] - 3.1 * speed[i]) * dt
    }
    for (let i = 0; i < NODES; i++) height[i] += speed[i] * dt
  }

  function band(width: number) {
    if (!context) return
    const ratio = Math.min(devicePixelRatio, 2)
    const tall = canvas.clientHeight
    if (canvas.width !== Math.round(width * ratio)) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(tall * ratio)
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, tall)
    const half =
      Number.parseFloat(getComputedStyle(stage).getPropertyValue("--band")) / 2
    const paint = context.createLinearGradient(-20, 0, width + 20, 0)
    const top: [number, number][] = []
    const bottom: [number, number][] = []
    for (let i = 0; i <= 80; i++) {
      const x = -20 + ((width + 40) * i) / 80
      const y = at(x)
      const tilt = slope(x)
      const angle = Math.atan(tilt)
      const [dx, dy] = [Math.sin(angle) * half, Math.cos(angle) * half]
      top.push([x + dx, y - dy])
      bottom.push([x - dx, y + dy])
      // The satin is bright where it climbs and dark where it falls.
      const light = Math.max(-0.34, Math.min(0.3, -tilt * 0.62))
      const base = Math.abs(x - width / 2) < front ? copied : sale
      const color = base.map((part) =>
        Math.round(light > 0 ? part + (255 - part) * light : part * (1 + light))
      )
      paint.addColorStop(i / 80, `rgb(${color})`)
    }
    context.beginPath()
    for (const [x, y] of [...top, ...bottom.reverse()]) context.lineTo(x, y)
    context.closePath()
    context.shadowColor = "#00000038"
    context.shadowBlur = 22 * ratio
    context.shadowOffsetY = 12 * ratio
    context.fillStyle = paint
    context.fill()
    context.shadowColor = "transparent"
  }

  return {
    frame(dt: number) {
      const width = stage.clientWidth
      if (width !== measured) measure()
      if (!still) {
        time += dt
        travel += SPEED * dt
        const steps = Math.ceil(dt / 0.004)
        for (let i = 0; i < steps; i++) wave(dt / steps)
      }
      const reach = goal * (width / 2 + 40)
      const stride = (width / 2) * dt * 2.1
      front = still
        ? reach
        : front + Math.max(-stride, Math.min(stride, reach - front))
      band(width)

      for (const [r, { letters, loop }] of rows.entries()) {
        const offset = wrap(travel, loop)
        for (const { el, home, size } of letters) {
          const x = home - offset + size / 2
          const inside = Math.abs(x - width / 2) < front
          const hidden = x < -40 || x > width + 40 || inside !== (r === 1)
          el.style.visibility = hidden ? "hidden" : "visible"
          if (hidden) continue
          el.style.transform = `translate(${x - home - size / 2}px, ${at(x)}px) translateY(-50%) rotate(${Math.atan(slope(x))}rad)`
        }
      }
    },
    /** Pushes the ribbon near `x`. */
    push(x: number, force: number, spread = 5) {
      const middle = (x / stage.clientWidth) * (NODES - 1)
      for (let i = 0; i < NODES; i++) {
        speed[i] += force * Math.exp(-(((i - middle) / spread) ** 2))
      }
    },
    distance: (x: number, y: number) => Math.abs(y - at(x)),
    message(next: number) {
      goal = next
    },
  }
}

export default function MarqueeRibbon() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ribbon = useRef<ReturnType<typeof createRibbon>>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const still = useReducedMotion() ?? false
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!stage.current || !canvas.current) return
    const current = createRibbon(stage.current, canvas.current, still)
    ribbon.current = current
    let [request, last] = [0, 0]
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      current.frame(Math.min(0.04, (now - last) / 1000))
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
      clearTimeout(timer.current)
    }
  }, [still])

  async function copy() {
    const middle = (stage.current?.clientWidth ?? 0) / 2
    try {
      await navigator.clipboard.writeText(CODE)
    } catch {
      return
    }
    setDone(true)
    ribbon.current?.message(1)
    ribbon.current?.push(middle, middle * 4, 4)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setDone(false)
      ribbon.current?.message(0)
    }, 3400)
  }

  const digits = (front: boolean) => (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 grid place-items-center text-[min(46cqw,300px)] leading-none font-bold tracking-[-0.075em] select-none",
        front && "z-20"
      )}
    >
      {/* The ribbon goes behind the 4 and the %, and in front of the 0. */}
      <span className="-translate-x-[0.03em]">
        4<span className={cn(front && "invisible")}>0</span>%
      </span>
    </span>
  )

  return (
    <div className="@container w-full max-w-[760px]">
      <section className="flex flex-col items-center text-center">
        <h2 className="sr-only">40% off everything in the winter sale</h2>
        <div
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            const [x, y] = [event.clientX - box.left, event.clientY - box.top]
            if (!ribbon.current || ribbon.current.distance(x, y) > 70) return
            const force = Math.max(-40, Math.min(40, event.movementY)) * 9
            ribbon.current.push(x, force)
          }}
          onPointerDown={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            ribbon.current?.push(event.clientX - box.left, 800)
          }}
          className="relative isolate h-[190px] w-full [--band:32] @lg:h-[310px] @lg:[--band:58]"
        >
          {digits(false)}
          <div
            ref={stage}
            aria-hidden="true"
            className="absolute inset-0 z-10 overflow-hidden mask-x-from-92% mask-x-to-100% text-[17px] leading-none font-bold tracking-[0.01em] text-white @lg:text-[30px]"
          >
            <canvas ref={canvas} className="absolute inset-0 size-full" />
            {messages.map((message) => (
              <Marquee
                key={message}
                data-row
                repeat={4}
                className="absolute inset-0 items-start p-0 [--gap:0px] *:animate-none!"
              >
                {[...message].map((letter, i) => (
                  <span
                    key={`${letter}-${i}`}
                    data-letter
                    className="invisible shrink-0 whitespace-pre"
                  >
                    {letter}
                  </span>
                ))}
              </Marquee>
            ))}
          </div>
          {digits(true)}
        </div>

        <p className="mt-3 text-[22px] leading-7 font-semibold tracking-[-0.03em] @lg:text-[28px] @lg:leading-9">
          Off everything until Sunday.
        </p>
        <button
          type="button"
          onClick={copy}
          className="bg-foreground text-background mt-5 grid h-11 place-items-center rounded-full px-5 text-[15px] font-medium transition-[scale] *:col-start-1 *:row-start-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3e1c] motion-safe:active:scale-[.97]"
        >
          {[
            { on: !done, Icon: Copy, label: `Copy code ${CODE}` },
            { on: done, Icon: Check, label: "Copied" },
          ].map(({ on, Icon, label }) => (
            <span
              key={label}
              aria-hidden={!on}
              className={cn(
                "flex items-center gap-2 transition-[opacity,filter,translate] duration-300",
                !on && "opacity-0 blur-[3px] motion-safe:translate-y-1.5"
              )}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </span>
          ))}
        </button>
      </section>
    </div>
  )
}
