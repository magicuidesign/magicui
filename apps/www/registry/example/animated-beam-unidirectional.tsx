"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamUnidirectional() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex h-24 w-full max-w-md items-center justify-between"
    >
      <div className={node} ref={fromRef} />
      <div className={node} ref={toRef} />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
        duration={2}
      />
    </div>
  )
}
