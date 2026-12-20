"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

function GradientLane({ start, stop }: { start: string; stop: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative flex h-12 w-full max-w-md items-center justify-between"
      ref={containerRef}
    >
      <div className={node} ref={fromRef} />
      <div className={node} ref={toRef} />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
        duration={2.5}
        gradientStartColor={start}
        gradientStopColor={stop}
      />
    </div>
  )
}

export default function AnimatedBeamGradient() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <GradientLane start="#22d3ee" stop="#2563eb" />
      <GradientLane start="#a78bfa" stop="#db2777" />
      <GradientLane start="#fbbf24" stop="#ea580c" />
    </div>
  )
}
