"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 h-24 w-10 rounded-full border bg-background shadow-sm flex flex-col items-center justify-around"

const lanes = [
  { offset: -32, color: "#0284c7" },
  { offset: 0, color: "#8b5cf6" },
  { offset: 32, color: "#f97316" },
]

export default function AnimatedBeamOffsets() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative flex h-32 w-full max-w-md items-center justify-between"
      ref={containerRef}
    >
      <div className={node} ref={fromRef}>
        {lanes.map(({ offset, color }) => (
          <span
            key={offset}
            style={{ backgroundColor: color }}
            className="size-2 rounded-full"
          />
        ))}
      </div>
      <div className={node} ref={toRef}>
        {[...lanes].reverse().map(({ offset, color }) => (
          <span
            key={offset}
            style={{ backgroundColor: color }}
            className="size-2 rounded-full"
          />
        ))}
      </div>
      {lanes.map(({ offset, color }) => (
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          key={offset}
          startXOffset={20}
          endXOffset={-20}
          startYOffset={offset}
          endYOffset={-offset}
          gradientStartColor={color}
          gradientStopColor={color}
          duration={2.5}
        />
      ))}
    </div>
  )
}
