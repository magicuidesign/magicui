"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamPulse() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative flex h-24 w-full max-w-md items-center justify-between"
      ref={containerRef}
    >
      <div className={node} ref={fromRef} />
      <div className={node} ref={toRef} />
      {[0, 0.55, 1.1].map((delay) => (
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          key={delay}
          duration={1.5}
          delay={delay}
          repeatDelay={1.5}
          pathOpacity={delay === 0 ? 0.2 : 0}
        />
      ))}
    </div>
  )
}
