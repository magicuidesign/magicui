"use client"

import { useRef, useState } from "react"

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
  const [staggered, setStaggered] = useState(true)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div key={String(staggered)} className="flex w-full items-center px-4">
        <Segment delay={0} />
        <Segment delay={staggered ? 0.75 : 0} />
        <Segment delay={staggered ? 1.5 : 0} />
        <span className="bg-foreground ring-foreground/5 z-10 -mx-4 size-8 shrink-0 rounded-full border ring-4" />
      </div>
      <button
        type="button"
        className="bg-background hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background rounded-full border px-4 py-2 text-sm font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-pressed={staggered}
        onClick={() => setStaggered(!staggered)}
      >
        Stagger starts
      </button>
    </div>
  )
}
