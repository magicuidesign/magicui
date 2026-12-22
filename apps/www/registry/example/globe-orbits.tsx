"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { Globe } from "@/registry/magicui/globe"

const SHELLS = [
  {
    name: "Polar",
    satellites: 66,
    planes: 6,
    inclination: 86,
    spread: 180,
    altitude: 780,
    ring: 1.17,
    speed: 0.2,
  },
  {
    name: "Inclined",
    satellites: 48,
    planes: 8,
    inclination: 52,
    spread: 360,
    altitude: 1414,
    ring: 1.36,
    speed: 0.16,
  },
  {
    name: "Geostationary",
    satellites: 3,
    planes: 1,
    inclination: 0,
    spread: 360,
    altitude: 35786,
    ring: 1.82,
    speed: 0.05,
  },
]
type Shell = (typeof SHELLS)[number]

const TILT = 0.38
const TURN = Math.PI * 2
const MOST = 66

const CONFIG = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: TILT,
  dark: 1,
  diffuse: 1.4,
  mapSamples: 18000,
  mapBrightness: 4.4,
  baseColor: [0.4, 0.4, 0.4] as [number, number, number],
  markerColor: [1, 1, 1] as [number, number, number],
  glowColor: [0.32, 0.32, 0.32] as [number, number, number],
  markers: [],
  context: { preserveDrawingBuffer: true },
}

// Points spread evenly over the ground, used to measure real coverage.
const GROUND = Array.from({ length: 900 }, (_, index) => {
  const y = 1 - (2 * index + 1) / 900
  const turn = index * 2.399963
  const flat = Math.sqrt(1 - y * y)
  return [Math.cos(turn) * flat, y, Math.sin(turn) * flat]
})

/** The angle on the ground that sees a satellite 10° or more above the horizon. */
function footprint(altitude: number) {
  const mask = Math.PI / 18
  return Math.acos((6371 / (6371 + altitude)) * Math.cos(mask)) - mask
}

function orbit(angle: number, inclination: number, node: number) {
  const x = Math.cos(angle)
  const y = Math.sin(angle) * Math.sin(inclination)
  const z = Math.sin(angle) * Math.cos(inclination)
  return [
    x * Math.cos(node) + z * Math.sin(node),
    y,
    z * Math.cos(node) - x * Math.sin(node),
  ]
}

/** Tilts a point towards the viewer, like the globe itself. */
function project([x, y, z]: number[]) {
  return [
    x,
    y * Math.cos(TILT) - z * Math.sin(TILT),
    z * Math.cos(TILT) + y * Math.sin(TILT),
  ]
}

function goal(shell: Shell, index: number) {
  const slot = index % shell.satellites
  const perPlane = shell.satellites / shell.planes
  const plane = Math.floor(slot / perPlane)
  const spread = (shell.spread * Math.PI) / 180
  return {
    node: (plane / shell.planes) * spread,
    angle: ((slot % perPlane) / perPlane + plane / shell.satellites) * TURN,
    inclination: (shell.inclination * Math.PI) / 180,
    ring: shell.ring,
    reach: footprint(shell.altitude),
    show: Number(index < shell.satellites),
  }
}

const nearest = (from: number, to: number) =>
  from + ((((to - from) % TURN) + TURN * 1.5) % TURN) - Math.PI

/** Moves every satellite to its place in the selected shell. */
function createConstellation() {
  const satellites = Array.from({ length: MOST }, (_, index) =>
    goal(SHELLS[0], index)
  )
  let [speed, travel, spin] = [SHELLS[0].speed, 0, 0]
  return (shell: Shell, delta: number, still: boolean) => {
    if (!still) {
      speed += (shell.speed - speed) * delta * 3
      travel += speed * delta
      spin += delta * 0.07
    }
    return satellites.map((now, index) => {
      const next = goal(shell, index)
      const pace = 2.6 + 2.4 * (1 - index / MOST)
      const ease = still ? 1 : 1 - Math.exp(-pace * delta)
      now.node += (nearest(now.node, next.node) - now.node) * ease
      now.angle += (nearest(now.angle, next.angle) - now.angle) * ease
      now.inclination += (next.inclination - now.inclination) * ease
      now.ring += (next.ring - now.ring) * ease
      now.reach += (next.reach - now.reach) * ease
      now.show += (next.show - now.show) * Math.min(1, ease * 2.4)
      return { ...now, node: now.node + spin, angle: now.angle + travel }
    })
  }
}
type Satellite = ReturnType<ReturnType<typeof createConstellation>>[number]

function coverage(satellites: Satellite[]) {
  const live = satellites
    .filter(({ show }) => show > 0.5)
    .map(({ angle, inclination, node, reach }) => ({
      at: orbit(angle, inclination, node),
      limit: Math.cos(reach),
    }))
  const seen = GROUND.filter(([x, y, z]) =>
    live.some(({ at, limit }) => at[0] * x + at[1] * y + at[2] * z > limit)
  )
  return seen.length / GROUND.length
}

function draw(
  context: CanvasRenderingContext2D,
  globe: HTMLCanvasElement,
  satellites: Satellite[],
  shell: Shell,
  size: { width: number; height: number; stage: number }
) {
  const { width, height, stage } = size
  const radius = stage * 0.4
  const [ink, accent] = getComputedStyle(context.canvas)
    .getPropertyValue("--inks")
    .split("|")
  context.clearRect(0, 0, width, height)
  context.save()
  context.translate(width / 2, height / 2)
  context.lineCap = "round"

  // Each orbit is one curve in two parts: behind the globe, then in front.
  const perPlane = shell.satellites / shell.planes
  const rings = satellites.filter((_, index) => index % perPlane === 0)
  const trace = (front: boolean) => {
    context.strokeStyle = ink
    context.lineWidth = 1
    for (const { inclination, node, ring, show } of rings) {
      context.beginPath()
      // The half that faces us starts where the curve crosses the picture plane.
      const [, , a] = project(orbit(0, inclination, node))
      const [, , b] = project(orbit(Math.PI / 2, inclination, node))
      const start = Math.atan2(b, a) + (front ? -0.5 : 0.5) * Math.PI
      for (let step = 0; step <= 60; step++) {
        const at = start + (step / 60) * Math.PI
        const [x, y] = project(orbit(at, inclination, node))
        context.lineTo(x * ring * radius, -y * ring * radius)
      }
      context.globalAlpha = show * (front ? 0.34 : 0.14)
      context.stroke()
    }
  }
  const dots = (front: boolean) => {
    context.fillStyle = accent
    for (const { angle, inclination, node, ring, show } of satellites) {
      const [x, y, z] = project(orbit(angle, inclination, node))
      if (z >= 0 !== front || show < 0.02) continue
      context.globalAlpha = show * (front ? 1 : 0.4)
      context.beginPath()
      const dot = (front ? 2.4 : 1.7) + Math.max(0, ring - 1.4) * 4
      context.arc(x * ring * radius, -y * ring * radius, dot, 0, TURN)
      context.fill()
    }
  }

  trace(false)
  dots(false)
  context.globalAlpha = 1
  context.drawImage(globe, -stage / 2, -stage / 2, stage, stage)

  // The ground that each satellite serves, cut off at the edge of the globe.
  context.lineWidth = 0.75
  context.strokeStyle = accent
  context.fillStyle = accent
  for (const { angle, inclination, node, reach, show } of satellites) {
    if (show < 0.02) continue
    const up = project(orbit(angle, inclination, node))
    if (up[2] < -Math.sin(reach)) continue
    const side = project(orbit(angle + Math.PI / 2, inclination, node))
    const across = [
      up[1] * side[2] - up[2] * side[1],
      up[2] * side[0] - up[0] * side[2],
      up[0] * side[1] - up[1] * side[0],
    ]
    context.beginPath()
    for (let step = 0; step < 72; step++) {
      const turn = (step / 72) * TURN
      const [x, y, z] = up.map(
        (value, axis) =>
          value * Math.cos(reach) +
          Math.sin(reach) *
            (side[axis] * Math.cos(turn) + across[axis] * Math.sin(turn))
      )
      const edge = z < 0 ? 1 / Math.hypot(x, y) : 1
      context.lineTo(x * edge * radius, -y * edge * radius)
    }
    context.closePath()
    context.globalAlpha = show * 0.075
    context.fill()
    context.globalAlpha = show * 0.42
    context.stroke()
  }
  trace(true)
  dots(true)
  context.restore()
}

/** Copies the globe. In light mode it turns the dark globe into a white one. */
function copy(
  target: CanvasRenderingContext2D,
  globe: HTMLCanvasElement,
  invert: boolean
) {
  const { canvas } = target
  if (canvas.width !== globe.width) {
    canvas.width = globe.width
    canvas.height = globe.height
  }
  target.globalCompositeOperation = "copy"
  target.drawImage(globe, 0, 0)
  if (!invert) return
  target.globalCompositeOperation = "difference"
  target.fillStyle = "white"
  target.fillRect(0, 0, canvas.width, canvas.height)
  target.globalCompositeOperation = "destination-in"
  target.drawImage(globe, 0, 0)
}

export default function GlobeOrbits() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const selected = useRef(0)
  const [shell, setShell] = useState(0)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const holder = stage.current
    const globe = holder?.querySelector("canvas")
    const context = surface?.getContext("2d")
    const print = document.createElement("canvas").getContext("2d")
    if (!surface || !holder || !globe || !context || !print) return
    const advance = createConstellation()
    const ratio = Math.min(Math.max(devicePixelRatio, 1), 2)
    let [request, last, age] = [0, 0, 0]
    let covered = 0.98
    let printed = 0
    const tick = (now: number) => {
      request = requestAnimationFrame(tick)
      const delta = Math.min(0.032, (now - last) / 1000)
      last = now
      age += delta
      const [width, height] = [surface.clientWidth, surface.clientHeight]
      if (surface.width !== Math.round(width * ratio)) {
        surface.width = Math.round(width * ratio)
        surface.height = Math.round(height * ratio)
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      // With reduced motion the first loaded frame stays, so the globe holds still.
      if (!still || age < 0.4) copy(print, globe, Number(dark) === 0)
      if (age > 0.4) surface.style.opacity = "1"
      const current = SHELLS[selected.current]
      const satellites = advance(current, delta, still)
      const size = { width, height, stage: holder.clientWidth }
      draw(context, print.canvas, satellites, current, size)
      covered += (coverage(satellites) - covered) * (still ? 1 : delta * 6)
      if (readout.current && Math.abs(covered - printed) > 0.007) {
        printed = covered
        readout.current.textContent = `${Math.round(covered * 100)}%`
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request)
      if (entry.isIntersecting) request = requestAnimationFrame(tick)
    })
    observer.observe(surface)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
    }
  }, [still])

  const { satellites, altitude, inclination } = SHELLS[shell]

  return (
    <section className="relative isolate flex h-[436px] w-full max-w-4xl flex-col justify-between text-neutral-950 dark:text-white">
      <div
        ref={stage}
        className="absolute top-1/2 left-1/2 -z-10 size-[170px] -translate-x-1/2 -translate-y-1/2 sm:size-[336px]"
      >
        <Globe config={CONFIG} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 [--dark:0] [--inks:#171717|#f04a16] dark:[--dark:1] dark:[--inks:#ffffff|#ff7a45]"
      />

      <div className="pointer-events-none flex items-start justify-between">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          <span
            ref={readout}
            className="block text-[44px] leading-none font-medium tracking-[-0.05em] text-neutral-950 tabular-nums sm:text-[56px] dark:text-white"
          >
            98%
          </span>
          <span className="mt-1.5 block">of Earth covered</span>
        </p>
        <dl
          key={shell}
          className="grid grid-cols-[auto_auto] gap-x-2 gap-y-1 text-right text-xs tabular-nums sm:gap-x-3 sm:text-sm"
        >
          <dt className="text-neutral-500 dark:text-neutral-400">Satellites</dt>
          <dd className="font-medium">{satellites}</dd>
          <dt className="text-neutral-500 dark:text-neutral-400">Altitude</dt>
          <dd className="font-medium">{altitude.toLocaleString("en-US")} km</dd>
          <dt className="text-neutral-500 dark:text-neutral-400">
            Inclination
          </dt>
          <dd className="font-medium">{inclination}°</dd>
        </dl>
      </div>

      <div
        role="group"
        aria-label="Orbit"
        className="mx-auto flex rounded-full bg-neutral-100/80 p-1 backdrop-blur-md dark:bg-white/10"
      >
        {SHELLS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === shell}
            onClick={() => {
              selected.current = index
              setShell(index)
            }}
            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-neutral-600 transition-[background-color,color,box-shadow] duration-200 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 aria-pressed:bg-white aria-pressed:text-neutral-950 aria-pressed:shadow-[0_1px_3px_#0002,0_0_0_0.5px_#0001] sm:px-4 dark:text-neutral-300 dark:hover:text-white dark:aria-pressed:bg-white dark:aria-pressed:text-neutral-950"
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  )
}
