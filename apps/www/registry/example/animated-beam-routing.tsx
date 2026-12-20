"use client"

import { useRef, useState } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamRouting() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLButtonElement>(null)
  const [target, setTarget] = useState("B")

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-md items-center justify-between py-4"
    >
      <div className={node} ref={fromRef} />
      <div
        className="relative z-10 flex flex-col gap-4"
        role="group"
        aria-label="Beam destination"
      >
        {["A", "B", "C"].map((name) => (
          <button
            type="button"
            key={name}
            ref={target === name ? toRef : null}
            aria-pressed={target === name}
            onClick={() => setTarget(name)}
            className="bg-background hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background size-11 rounded-full border text-sm font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {name}
          </button>
        ))}
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
        key={target}
        duration={2}
      />
    </div>
  )
}
