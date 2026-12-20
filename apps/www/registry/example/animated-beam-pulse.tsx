"use client"

import { useRef, useState } from "react"

import { AnimatedBeam } from "@/registry/magicui/animated-beam"

const node =
  "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border bg-background shadow-sm ring-4 ring-foreground/5 after:size-2.5 after:rounded-full after:bg-foreground"

export default function AnimatedBeamPulse() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRef = useRef<HTMLDivElement>(null)
  const toRef = useRef<HTMLDivElement>(null)
  const [shot, setShot] = useState({ id: 0, count: 1 })

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div
        className="relative flex h-24 w-full max-w-md items-center justify-between"
        ref={containerRef}
      >
        <div className={node} ref={fromRef} />
        <div className={node} ref={toRef} />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          key={shot.id}
          duration={1.3}
          repeat={shot.count - 1}
          repeatDelay={0.2}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[1, 3].map((count) => (
          <button
            type="button"
            className="bg-background hover:bg-muted rounded-full border px-3 py-2 text-sm font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            key={count}
            onClick={() => setShot({ id: shot.id + 1, count })}
          >
            Send {count === 1 ? "one" : "three"}
          </button>
        ))}
      </div>
      <span
        role="status"
        className="sr-only motion-reduce:not-sr-only motion-reduce:text-sm"
      >
        {shot.id > 0 &&
          (shot.count === 1 ? "Sent one pulse" : "Sent three pulses")}
      </span>
    </div>
  )
}
