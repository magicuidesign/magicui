"use client"

import { useId, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const VISITORS = [
  312, 286, 254, 238, 262, 341, 468, 596, 642, 618, 655, 731, 802, 764, 728,
  791, 886, 948, 912, 846, 779, 802, 871, 924,
]
const WIDTH = 440
const HEIGHT = 160
const MAX = 1000

const POINTS = VISITORS.map((value, index) => ({
  x: (index / (VISITORS.length - 1)) * WIDTH,
  y: HEIGHT - (value / MAX) * HEIGHT,
}))

// Each curve leaves a point along the line between its two neighbors.
const LINE = POINTS.map((point, index) => {
  if (index === 0) return `M${point.x} ${point.y}`
  const start = POINTS[index - 1]
  const before = POINTS[index - 2] ?? start
  const after = POINTS[index + 1] ?? point
  const x1 = start.x + (point.x - before.x) / 6
  const y1 = start.y + (point.y - before.y) / 6
  const x2 = point.x - (after.x - start.x) / 6
  const y2 = point.y - (after.y - start.y) / 6
  return `C${x1} ${y1} ${x2} ${y2} ${point.x} ${point.y}`
}).join(" ")

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`

export default function BacklightChart() {
  const id = useId()
  const [hour, setHour] = useState(VISITORS.length - 1)
  const reduceMotion = useReducedMotion()
  const point = POINTS[hour]

  return (
    <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-neutral-950 p-6 text-white">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-neutral-400">Visitors</p>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {VISITORS[hour]}
          </p>
        </div>
        <p className="text-sm text-neutral-400 tabular-nums">
          {formatHour(hour)}
        </p>
      </div>

      <div className="relative mt-8" style={{ aspectRatio: WIDTH / HEIGHT }}>
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-between"
        >
          {["top", "upper", "lower", "bottom"].map((line) => (
            <span key={line} className="h-px bg-white/[0.06]" />
          ))}
        </div>

        <Backlight blur={16} saturation={1.8} className="relative">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="block w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={id}
                x1="0"
                x2={WIDTH}
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#4f7cff" />
                <stop offset="0.45" stopColor="#a45cff" />
                <stop offset="0.75" stopColor="#ff5ca8" />
                <stop offset="1" stopColor="#ffa24c" />
              </linearGradient>
            </defs>
            <motion.path
              d={LINE}
              fill="none"
              stroke={`url(#${id})`}
              strokeWidth="4"
              strokeLinecap="round"
              initial={reduceMotion ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: [0.77, 0, 0.175, 1] }}
            />
          </svg>
        </Backlight>

        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-neutral-950 bg-white"
          style={{
            left: `${(point.x / WIDTH) * 100}%`,
            top: `${(point.y / HEIGHT) * 100}%`,
          }}
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: reduceMotion ? 0 : 1.4, duration: 0.2 }}
        />

        <input
          type="range"
          min={0}
          max={VISITORS.length - 1}
          value={hour}
          aria-label="Hour"
          aria-valuetext={`${formatHour(hour)}, ${VISITORS[hour]} visitors`}
          onChange={(event) => setHour(Number(event.target.value))}
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            const ratio = (event.clientX - box.left) / box.width
            const last = VISITORS.length - 1
            setHour(Math.min(last, Math.max(0, Math.round(ratio * last))))
          }}
          className="peer absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0"
        />
        <span className="pointer-events-none absolute -inset-3 rounded-lg peer-focus-visible:outline-2 peer-focus-visible:outline-white/60" />
      </div>

      <div
        aria-hidden="true"
        className="mt-4 flex justify-between text-xs text-neutral-400 tabular-nums"
      >
        <span>00:00</span>
        <span>12:00</span>
        <span>23:00</span>
      </div>
    </div>
  )
}
