"use client"

import { useId } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Backlight } from "@/registry/magicui/backlight"

const RINGS = [
  {
    label: "Move",
    value: 482,
    goal: 560,
    unit: "cal",
    radius: 84,
    from: "#ff2d6f",
    to: "#ff7a5c",
  },
  {
    label: "Exercise",
    value: 24,
    goal: 30,
    unit: "min",
    radius: 62,
    from: "#8be000",
    to: "#d4ff3a",
  },
  {
    label: "Stand",
    value: 7,
    goal: 12,
    unit: "hr",
    radius: 40,
    from: "#00b8f5",
    to: "#3df5e0",
  },
]

export default function BacklightRings() {
  const id = useId()
  const reduceMotion = useReducedMotion()

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
      <div className="relative size-52">
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          {RINGS.map((ring) => (
            <circle
              key={ring.label}
              cx="100"
              cy="100"
              r={ring.radius}
              fill="none"
              stroke={ring.from}
              strokeOpacity="0.16"
              strokeWidth="18"
            />
          ))}
        </svg>
        <Backlight blur={14} saturation={1.6} opacity={0.75}>
          <svg
            viewBox="0 0 200 200"
            className="size-full -rotate-90"
            aria-hidden="true"
          >
            <defs>
              {RINGS.map((ring) => (
                <linearGradient
                  key={ring.label}
                  id={`${id}-${ring.label}`}
                  x1="1"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop stopColor={ring.from} />
                  <stop offset="1" stopColor={ring.to} />
                </linearGradient>
              ))}
            </defs>
            {RINGS.map((ring, index) => (
              <motion.circle
                key={ring.label}
                cx="100"
                cy="100"
                r={ring.radius}
                fill="none"
                stroke={`url(#${id}-${ring.label})`}
                strokeLinecap="round"
                strokeWidth="18"
                initial={reduceMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: ring.value / ring.goal }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 1.4,
                  delay: reduceMotion ? 0 : index * 0.12,
                  ease: [0.23, 1, 0.32, 1],
                }}
              />
            ))}
          </svg>
        </Backlight>
      </div>

      <dl className="relative flex gap-8 sm:flex-col sm:gap-4">
        {RINGS.map((ring) => (
          <div key={ring.label}>
            <dt className="text-muted-foreground flex items-center gap-2 text-sm">
              <span
                className="size-2 rounded-full"
                style={{ background: ring.from }}
              />
              {ring.label}
            </dt>
            <dd className="text-foreground text-xl font-semibold tracking-tight tabular-nums">
              {ring.value}
              <span className="text-muted-foreground text-sm font-normal">
                /{ring.goal} {ring.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
