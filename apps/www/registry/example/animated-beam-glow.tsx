"use client"

import { useRef, useState } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamGlow() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const [glow, setGlow] = useState(true)
  const [track, setTrack] = useState(true)
  const beam = {
    containerRef,
    fromRef,
    toRef,
    curvature: 60,
    duration: 2.5,
    gradientStartColor: "#22d3ee",
    gradientStopColor: "#8b5cf6",
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div
        className="relative flex h-28 w-full max-w-md items-center justify-between"
        ref={containerRef}
      >
        <div className={node} ref={fromRef} />
        <div className={node} ref={toRef} />
        <AnimatedBeam
          {...beam}
          className={glow ? "blur-sm" : "hidden"}
          pathWidth={10}
          pathOpacity={0}
        />
        <AnimatedBeam
          {...beam}
          pathWidth={2}
          pathColor="currentColor"
          pathOpacity={track ? 0.2 : 0}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className="bg-background hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background rounded-full border px-4 py-2 text-sm font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-pressed={glow}
          onClick={() => setGlow(!glow)}
        >
          Glow
        </button>
        <button
          type="button"
          className="bg-background hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background rounded-full border px-4 py-2 text-sm font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-pressed={track}
          onClick={() => setTrack(!track)}
        >
          Track
        </button>
      </div>
    </div>
  )
}
