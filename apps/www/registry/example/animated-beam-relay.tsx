"use client"

import { useRef } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

function Segment({ delay }: { delay: number }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex h-24 flex-1 items-center justify-between"
    >
      <div
        ref={fromRef}
        className="bg-background after:bg-foreground z-10 -ml-4 grid size-8 place-items-center rounded-full border shadow-sm after:size-2 after:rounded-full"
      />
      <div ref={toRef} className="absolute right-0 size-0" />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
        delay={delay}
        duration={1.6}
        repeatDelay={1.1}
      />
    </div>
  )
}

export default function AnimatedBeamRelay() {
  return (
    <div className="flex w-full max-w-md items-center px-4">
      <Segment delay={0} />
      <Segment delay={0.75} />
      <Segment delay={1.5} />
      <span className="bg-foreground ring-foreground/5 z-10 -mx-4 size-8 shrink-0 rounded-full border ring-4" />
    </div>
  )
}
