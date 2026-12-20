"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

function SpeedLane({ duration }: { duration: number }) {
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
        duration={duration}
      />
    </div>
  )
}

export default function AnimatedBeamSpeed() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <SpeedLane duration={1} />
      <SpeedLane duration={2} />
      <SpeedLane duration={4} />
    </div>
  )
}
