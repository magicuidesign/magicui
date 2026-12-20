"use client"

import { useRef, useState } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const [curvature, setCurvature] = useState(96)
  const [duration, setDuration] = useState(2)
  const [reverse, setReverse] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div
        className="relative flex h-44 w-full max-w-md items-center justify-between"
        ref={containerRef}
      >
        <div className={node} ref={fromRef} />
        <div className={node} ref={toRef} />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          key={`${duration}-${reverse}`}
          curvature={curvature}
          duration={duration}
          reverse={reverse}
          pathWidth={3}
          gradientStartColor="#38bdf8"
          gradientStopColor="#8b5cf6"
        />
      </div>
      <div className="grid w-full max-w-xs gap-3 text-sm">
        <label className="grid grid-cols-[1fr_auto] items-center gap-1">
          Curvature
          <input
            type="range"
            min="-140"
            max="140"
            value={curvature}
            onChange={(event) => setCurvature(event.target.valueAsNumber)}
            className="accent-foreground col-span-2 row-start-2 h-6 w-full min-w-0 cursor-pointer"
          />
          <span aria-hidden="true" className="text-right font-mono text-xs">
            {curvature}
          </span>
        </label>
        <label className="grid grid-cols-[1fr_auto] items-center gap-1">
          Duration
          <input
            type="range"
            min="0.5"
            max="6"
            step="0.5"
            value={duration}
            aria-valuetext={`${duration} seconds`}
            onChange={(event) => setDuration(event.target.valueAsNumber)}
            className="accent-foreground col-span-2 row-start-2 h-6 w-full min-w-0 cursor-pointer"
          />
          <span aria-hidden="true" className="text-right font-mono text-xs">
            {duration}s
          </span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={reverse}
            onChange={(event) => setReverse(event.target.checked)}
            className="accent-foreground size-4"
          />
          Reverse direction
        </label>
      </div>
    </div>
  )
}
