"use client"

import { useRef, useState } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamResponsive() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(80)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div
        className="relative flex h-36 w-full max-w-md items-center justify-between rounded-xl border border-dashed px-2"
        style={{ width: `${width}%` }}
        ref={containerRef}
      >
        <div className={node} ref={fromRef} />
        <div className={node} ref={toRef} />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          curvature={84}
          duration={2.5}
        />
      </div>
      <label className="flex w-full max-w-xs items-center gap-3 text-sm">
        Width
        <input
          className="accent-foreground w-full min-w-0 cursor-pointer"
          type="range"
          min="55"
          max="100"
          value={width}
          aria-valuetext={`${width}%`}
          onChange={(event) => setWidth(event.target.valueAsNumber)}
        />
        <span aria-hidden="true" className="w-12 text-right font-mono text-xs">
          {width}%
        </span>
      </label>
    </div>
  )
}
